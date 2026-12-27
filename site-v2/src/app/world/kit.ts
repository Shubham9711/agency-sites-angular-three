import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FOG_COLOR, PALETTE } from './stage';

/**
 * Procedural parts for the consultancy floor. No model files, no image files:
 * screen content is either emissive geometry or a canvas texture generated here.
 *
 * Everything is built through a `Kit`, which is one station's worth of shared
 * geometry, materials and textures plus a pool that frees all of it. Geometry is
 * cached by shape key, so fifty status tiles cost one buffer, and anything that
 * repeats more than a handful of times is handed back as an `InstancedMesh`.
 */

export const TAU = Math.PI * 2;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a || 1e-6));
  return t * t * (3 - 2 * t);
};

export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

/** Deterministic PRNG, so every visitor walks the same floor. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Scratch objects, reused so the animation loop allocates nothing. */
export const M4 = new THREE.Matrix4();
export const QT = new THREE.Quaternion();
export const QI = new THREE.Quaternion();
export const V3 = new THREE.Vector3();
export const SC = new THREE.Vector3();
export const CL = new THREE.Color();
export const CL2 = new THREE.Color();

/** Every geometry, material, texture and InstancedMesh passes through here so dispose is exhaustive. */
export class Pool {
  private geos = new Set<THREE.BufferGeometry>();
  private mats = new Set<THREE.Material>();
  private inst = new Set<THREE.InstancedMesh>();
  private texs = new Set<THREE.Texture>();

  g<T extends THREE.BufferGeometry>(x: T): T {
    this.geos.add(x);
    return x;
  }
  m<T extends THREE.Material>(x: T): T {
    this.mats.add(x);
    return x;
  }
  i<T extends THREE.InstancedMesh>(x: T): T {
    this.inst.add(x);
    return x;
  }
  x<T extends THREE.Texture>(t: T): T {
    this.texs.add(t);
    return t;
  }
  dispose() {
    this.inst.forEach((x) => x.dispose());
    this.geos.forEach((x) => x.dispose());
    this.mats.forEach((x) => x.dispose());
    this.texs.forEach((x) => x.dispose());
    this.inst.clear();
    this.geos.clear();
    this.mats.clear();
    this.texs.clear();
  }
}

/** A recessed ceiling fixture: the one practical light in a room. */
export type Fixture = THREE.Group & { core: THREE.Mesh; light: THREE.PointLight };

export type Ground = {
  scene: THREE.Scene;
  /** Everything a station builds hangs off this, so one transform moves the lot. */
  root: THREE.Group;
  /** Cold key light, from high and to one side. */
  key: THREE.DirectionalLight;
  /** Back light; drives the edge contrast that keeps the middle of frame calm. */
  rim: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
};

/**
 * Grow a tube (or any geometry whose index runs along its path) from its start.
 * `TubeGeometry` emits indices ring by ring in path order, so a draw range is
 * a free growth animation with no buffer writes.
 */
export function grow(mesh: THREE.Mesh, f: number) {
  const idx = mesh.geometry.getIndex();
  if (!idx) return;
  const n = Math.round((idx.count * clamp01(f)) / 6) * 6;
  mesh.geometry.setDrawRange(0, n);
  mesh.visible = n > 0;
}

/** Same idea for a line strip: a draw range reveals it vertex by vertex. */
export function reveal(line: THREE.Line, count: number) {
  const n = Math.max(0, Math.round(count));
  line.geometry.setDrawRange(0, n);
  line.visible = n > 1;
}

/* -------------------------------------------------------------------------- */

type Mats = {
  /** Walls and ceiling: matte deep navy architecture. */
  shell: THREE.MeshStandardMaterial;
  /** Floor plate, a shade deeper than the walls. */
  plate: THREE.MeshStandardMaterial;
  /** Brushed dark furniture: desks, tables, rack bodies. */
  deck: THREE.MeshStandardMaterial;
  /** Trim, rails, bezels, mullions. */
  metal: THREE.MeshStandardMaterial;
  /** Near-black shells for anything that frames a screen. */
  case: THREE.MeshStandardMaterial;
  /** Partition glass. */
  glass: THREE.MeshPhysicalMaterial;
  /** Lit screen surface, carrying the pixel-grid texture. */
  screen: THREE.MeshBasicMaterial;
  /** The same, held well under the bloom threshold for background panels. */
  screenDim: THREE.MeshBasicMaterial;
  /**
   * Unlit white base, so `instanceColor` carries a per-element screen colour.
   * Instance colours above 1 are the intended way to push an element over the
   * bloom threshold; see HOT in `stations.ts`.
   */
  emit: THREE.MeshBasicMaterial;
  /** Additive volume for holographic shells. */
  holo: THREE.MeshBasicMaterial;
  /** White lit base, so `instanceColor` tints a physical part. */
  tint: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  /** The ceiling fixture core, kept separate so its breath is its own. */
  lamp: THREE.MeshStandardMaterial;
  data: THREE.MeshStandardMaterial;
  alert: THREE.MeshStandardMaterial;
  mote: THREE.PointsMaterial;
  spark: THREE.PointsMaterial;
  /** Chart and sparkline strokes. */
  trace: THREE.LineBasicMaterial;
};

export class Kit {
  readonly pool = new Pool();
  readonly accent: THREE.Color;
  readonly mats: Mats;
  private cache = new Map<string, THREE.BufferGeometry>();
  private grid?: THREE.Texture;

  constructor(accent: string) {
    this.accent = new THREE.Color(accent);
    const p = this.pool;
    const hot = this.accent;

    this.mats = {
      shell: p.m(
        new THREE.MeshStandardMaterial({ color: PALETTE.night2, roughness: 0.92, metalness: 0.04 }),
      ),
      plate: p.m(
        new THREE.MeshStandardMaterial({ color: PALETTE.deep, roughness: 0.84, metalness: 0.12 }),
      ),
      deck: p.m(
        new THREE.MeshStandardMaterial({ color: PALETTE.bark, roughness: 0.42, metalness: 0.55 }),
      ),
      metal: p.m(
        new THREE.MeshStandardMaterial({ color: 0x3b4576, roughness: 0.26, metalness: 0.88 }),
      ),
      case: p.m(
        new THREE.MeshStandardMaterial({ color: 0x0d1226, roughness: 0.58, metalness: 0.3 }),
      ),
      glass: p.m(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(PALETTE.glow),
          roughness: 0.06,
          metalness: 0,
          transparent: true,
          opacity: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
        }),
      ),
      screen: p.m(
        new THREE.MeshBasicMaterial({ color: 0x5663b4, map: this.gridTexture(p) }),
      ),
      screenDim: p.m(
        new THREE.MeshBasicMaterial({ color: 0x232c58, map: this.gridTexture(p) }),
      ),
      emit: p.m(new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })),
      holo: p.m(
        new THREE.MeshBasicMaterial({
          color: hot.clone(),
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
      tint: p.m(
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.46, metalness: 0.24 }),
      ),
      accent: p.m(
        new THREE.MeshStandardMaterial({
          color: hot,
          roughness: 0.34,
          metalness: 0.08,
          emissive: hot.clone(),
          emissiveIntensity: 3.0,
        }),
      ),
      lamp: p.m(
        new THREE.MeshStandardMaterial({
          color: hot,
          roughness: 0.3,
          metalness: 0,
          emissive: hot.clone(),
          emissiveIntensity: 3.2,
        }),
      ),
      data: p.m(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(PALETTE.water),
          roughness: 0.3,
          metalness: 0,
          emissive: new THREE.Color(PALETTE.water),
          emissiveIntensity: 1.7,
        }),
      ),
      alert: p.m(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(PALETTE.lantern),
          roughness: 0.34,
          metalness: 0,
          emissive: new THREE.Color(PALETTE.lantern),
          emissiveIntensity: 2.1,
        }),
      ),
      mote: p.m(
        new THREE.PointsMaterial({
          color: new THREE.Color(PALETTE.cream),
          size: 0.03,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
      spark: p.m(
        new THREE.PointsMaterial({
          color: hot.clone().multiplyScalar(1.7),
          size: 0.05,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
      trace: p.m(
        new THREE.LineBasicMaterial({
          color: new THREE.Color(PALETTE.water),
          transparent: true,
          opacity: 0.85,
        }),
      ),
    };
  }

  /* --- scene scaffold ---------------------------------------------------- */

  /** Night shell: fog, a cold key, an accent rim and a weak hemisphere. */
  stage(fogDensity = 0.05): Ground {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(FOG_COLOR, fogDensity);

    const root = new THREE.Group();
    scene.add(root);

    const hemi = new THREE.HemisphereLight(
      new THREE.Color(PALETTE.night2),
      new THREE.Color(PALETTE.deep),
      0.5,
    );
    scene.add(hemi);

    const key = new THREE.DirectionalLight(new THREE.Color(0xc8d2ff), 0.8);
    key.position.set(-5.5, 9, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -4;
    key.shadow.bias = -0.0015;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 3;
    scene.add(key);

    // Behind and low: separates silhouettes from the fog at the frame edges
    // while leaving the middle of the picture quiet enough to read copy over.
    const rim = new THREE.DirectionalLight(this.accent.clone(), 0.45);
    rim.position.set(4.5, 1.8, -6);
    scene.add(rim);

    return { scene, root, key, rim, hemi };
  }

  /** Flat catcher under a station. Big enough to vanish into the fog. */
  floor(radius = 14): THREE.Mesh {
    const mesh = new THREE.Mesh(
      this.geo(`floor:${radius}`, () => new THREE.CircleGeometry(radius, 40)),
      this.mats.plate,
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * The room itself: back wall, one side wall, a ceiling slab, a skirting
   * plinth and a few pilasters. One merged geometry, so a whole room is one
   * draw call. `wallSide` is which side of x the solid wall stands on.
   */
  room(w = 9.5, h = 3.5, d = 7.5, wallSide: 1 | -1 = -1): THREE.Mesh {
    const mesh = new THREE.Mesh(
      this.geo(`room:${w}:${h}:${d}:${wallSide}`, () => buildRoom(w, h, d, wallSide)),
      this.mats.shell,
    );
    mesh.receiveShadow = true;
    return mesh;
  }

  /* --- parts ------------------------------------------------------------- */

  /** Unit bar along +Y, so a scale on Y is a length. */
  barGeo(thickness = 0.07): THREE.BufferGeometry {
    return this.geo(`bar:${thickness}`, () => new THREE.BoxGeometry(thickness, 1, thickness));
  }

  bar(length = 1, thickness = 0.07, material?: THREE.Material): THREE.Mesh {
    const mesh = new THREE.Mesh(this.barGeo(thickness), material ?? this.mats.metal);
    mesh.scale.y = length;
    mesh.castShadow = true;
    return mesh;
  }

  /** Flat slab, unit on x and y, thin on z: cards, tiles, rows, strike-throughs. */
  slabGeo(thickness = 0.016): THREE.BufferGeometry {
    return this.geo(`slab:${thickness}`, () => new THREE.BoxGeometry(1, 1, thickness));
  }

  /** Rectangular bezel of four bars, merged. Unit by default so it can be scaled. */
  frameGeo(w = 1, h = 1, t = 0.05): THREE.BufferGeometry {
    return this.geo(`frame:${w}:${h}:${t}`, () => buildFrame(w, h, t));
  }

  frame(w = 1, h = 1, t = 0.05): THREE.Mesh {
    const mesh = new THREE.Mesh(this.frameGeo(w, h, t), this.mats.metal);
    mesh.castShadow = true;
    return mesh;
  }

  /**
   * Screen plane with the pixel grid tiled `cx` by `cy`. The tiling lives in
   * the UVs rather than the texture, so every screen in a station can share
   * one material and stay one draw call each.
   */
  screenGeo(w = 1, h = 1, cx = 8, cy = 6): THREE.BufferGeometry {
    return this.geo(`screen:${w}:${h}:${cx}:${cy}`, () => {
      const g = new THREE.PlaneGeometry(w, h, 1, 1);
      const uv = g.getAttribute('uv') as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * cx, uv.getY(i) * cy);
      return g;
    });
  }

  screen(w = 1, h = 1, cx = 8, cy = 6, dim = false): THREE.Mesh {
    return new THREE.Mesh(
      this.screenGeo(w, h, cx, cy),
      dim ? this.mats.screenDim : this.mats.screen,
    );
  }

  /** Partition glass. Single plane, double sided, barely there. */
  partition(w = 3, h = 3): THREE.Mesh {
    const mesh = new THREE.Mesh(
      this.geo(`pane:${w}:${h}`, () => new THREE.PlaneGeometry(w, h, 1, 1)),
      this.mats.glass,
    );
    mesh.renderOrder = 2;
    return mesh;
  }

  /** Desk or bench: a top slab, two end panels and a modesty panel, merged. */
  deskGeo(w = 1.8, d = 0.8, h = 0.74): THREE.BufferGeometry {
    return this.geo(`desk:${w}:${d}:${h}`, () => buildDesk(w, d, h));
  }

  desk(w = 1.8, d = 0.8, h = 0.74): THREE.Mesh {
    const mesh = new THREE.Mesh(this.deskGeo(w, d, h), this.mats.deck);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Task chair, merged: pad, back, column, base. Sized to sit at a 0.74 desk. */
  seatGeo(scale = 1): THREE.BufferGeometry {
    return this.geo(`seat:${scale}`, () => buildSeat(scale));
  }

  /** Server rack: side rails, top and bottom plates, and shelf plates. */
  rackGeo(w = 0.9, h = 2.1, d = 0.62): THREE.BufferGeometry {
    return this.geo(`rack:${w}:${h}:${d}`, () => buildRack(w, h, d));
  }

  /** Strategy table: a thick top on a pedestal with a base plate. */
  tableGeo(w = 2.6, d = 1.5, h = 0.78): THREE.BufferGeometry {
    return this.geo(`table:${w}:${d}:${h}`, () => buildTable(w, d, h));
  }

  table(w = 2.6, d = 1.5, h = 0.78): THREE.Mesh {
    const mesh = new THREE.Mesh(this.tableGeo(w, d, h), this.mats.deck);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Small cube for packets and components. */
  chipGeo(size = 0.06): THREE.BufferGeometry {
    return this.geo(`chip:${size}`, () => new THREE.BoxGeometry(size, size, size));
  }

  /** Pipeline stage marker. */
  nodeGeo(radius = 0.11): THREE.BufferGeometry {
    return this.geo(`node:${radius}`, () => new THREE.OctahedronGeometry(radius, 0));
  }

  /** Selection halo. */
  ringGeo(radius = 0.5, tube = 0.014): THREE.BufferGeometry {
    return this.geo(`ring:${radius}:${tube}`, () => new THREE.TorusGeometry(radius, tube, 6, 44));
  }

  /** Bendable conduit through `points`. `grow()` reveals it along its length. */
  conduit(
    points: readonly THREE.Vector3[],
    radius = 0.05,
    opts: { material?: THREE.Material; segments?: number; radial?: number } = {},
  ): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => p.clone()), false, 'catmullrom', 0.4);
    const geo = this.pool.g(
      new THREE.TubeGeometry(curve, opts.segments ?? 48, radius, opts.radial ?? 6, false),
    );
    const mesh = new THREE.Mesh(geo, opts.material ?? this.mats.metal);
    mesh.castShadow = true;
    return mesh;
  }

  /** Curve for a conduit, so a station can sample positions along the same path. */
  static curve(points: readonly THREE.Vector3[]): THREE.CatmullRomCurve3 {
    return new THREE.CatmullRomCurve3(points.map((p) => p.clone()), false, 'catmullrom', 0.4);
  }

  /** Recessed ceiling fixture: an emissive disc in a dark housing, plus a light. */
  fixture(radius = 0.2, intensity = 2.4, distance = 9): Fixture {
    const group = new THREE.Group() as Fixture;

    const core = new THREE.Mesh(
      this.geo(`fixtureCore:${radius}`, () => {
        const g = new THREE.CylinderGeometry(radius, radius * 0.94, 0.02, 18, 1);
        g.translate(0, -0.02, 0);
        return g;
      }),
      this.mats.lamp,
    );
    group.add(core);

    const housing = new THREE.Mesh(
      this.geo(`fixtureCase:${radius}`, () => {
        const parts: THREE.BufferGeometry[] = [];
        const ring = new THREE.CylinderGeometry(radius * 1.16, radius * 1.16, 0.07, 18, 1, true);
        ring.translate(0, -0.02, 0);
        parts.push(ring);
        const cap = new THREE.CircleGeometry(radius * 1.16, 18);
        cap.rotateX(Math.PI / 2);
        cap.translate(0, 0.02, 0);
        parts.push(cap);
        const merged = mergeGeometries(parts, false);
        parts.forEach((x) => x.dispose());
        return merged;
      }),
      this.mats.case,
    );
    group.add(housing);

    const light = new THREE.PointLight(this.accent.clone(), intensity, distance, 2);
    light.position.y = -0.1;
    group.add(light);

    group.core = core;
    group.light = light;
    return group;
  }

  /** Point cloud the caller fills and refreshes; returns the attribute to flag. */
  motes(
    count: number,
    material: THREE.PointsMaterial,
  ): { points: THREE.Points; array: Float32Array; attr: THREE.BufferAttribute } {
    const array = new Float32Array(count * 3);
    const attr = new THREE.BufferAttribute(array, 3);
    const geo = this.pool.g(new THREE.BufferGeometry());
    geo.setAttribute('position', attr);
    const points = new THREE.Points(geo, material);
    points.frustumCulled = false;
    return { points, array, attr };
  }

  /** Line strip the caller animates vertex by vertex. */
  thread(
    count: number,
    material?: THREE.LineBasicMaterial,
  ): { line: THREE.Line; array: Float32Array; attr: THREE.BufferAttribute } {
    const array = new Float32Array(count * 3);
    const attr = new THREE.BufferAttribute(array, 3);
    const geo = this.pool.g(new THREE.BufferGeometry());
    geo.setAttribute('position', attr);
    const line = new THREE.Line(geo, material ?? this.mats.trace);
    line.frustumCulled = false;
    return { line, array, attr };
  }

  /**
   * One `LineSegments` for many short strokes. Two dozen sparklines in a single
   * buffer is one draw call instead of two dozen.
   */
  strokes(
    segments: number,
    material?: THREE.LineBasicMaterial,
  ): { lines: THREE.LineSegments; array: Float32Array; attr: THREE.BufferAttribute } {
    const array = new Float32Array(segments * 6);
    const attr = new THREE.BufferAttribute(array, 3);
    const geo = this.pool.g(new THREE.BufferGeometry());
    geo.setAttribute('position', attr);
    const lines = new THREE.LineSegments(geo, material ?? this.mats.trace);
    lines.frustumCulled = false;
    return { lines, array, attr };
  }

  instanced(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    count: number,
    tinted = false,
    shadow = true,
  ): THREE.InstancedMesh {
    const mesh = this.pool.i(new THREE.InstancedMesh(geometry, material, count));
    mesh.frustumCulled = false;
    mesh.castShadow = shadow;
    if (tinted) {
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3);
    }
    return mesh;
  }

  /** Register a geometry built elsewhere (merged shapes, mostly). */
  own<T extends THREE.BufferGeometry>(geometry: T): T {
    return this.pool.g(geometry);
  }

  dispose() {
    this.cache.clear();
    this.grid = undefined;
    this.pool.dispose();
  }

  private geo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
    const hit = this.cache.get(key);
    if (hit) return hit;
    const made = this.pool.g(make());
    this.cache.set(key, made);
    return made;
  }

  /**
   * One tileable cell, drawn once: a near-white field with darker rules and a
   * scanline. Repeated through the UVs it reads as the pixel grid of a large
   * display, which is what stops these screens looking like painted
   * rectangles. It averages high on purpose - the panel's actual brightness is
   * set by the material colour, so it can be held under the bloom threshold.
   */
  private gridTexture(p: Pool): THREE.Texture {
    if (this.grid) return this.grid;
    const N = 32;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#d8ddf6';
      ctx.fillRect(0, 0, N, N);
      ctx.fillStyle = 'rgba(26,34,78,0.55)';
      ctx.fillRect(0, 0, N, 1);
      ctx.fillRect(0, 0, 1, N);
      ctx.fillStyle = 'rgba(26,34,78,0.22)';
      ctx.fillRect(0, N / 2, N, 1);
      ctx.fillRect(N / 2, 0, 1, N);
    }
    const tex = p.x(new THREE.CanvasTexture(c));
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    this.grid = tex;
    return tex;
  }
}

/* -------------------------------------------------------------------------- */

function buildRoom(w: number, h: number, d: number, wallSide: 1 | -1): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const back = new THREE.PlaneGeometry(w, h, 1, 1);
  back.translate(0, h / 2, -d / 2);
  parts.push(back);

  const side = new THREE.PlaneGeometry(d, h, 1, 1);
  side.rotateY((wallSide * -Math.PI) / 2);
  side.translate((wallSide * w) / 2, h / 2, 0);
  parts.push(side);

  const ceil = new THREE.PlaneGeometry(w, d, 1, 1);
  ceil.rotateX(Math.PI / 2);
  ceil.translate(0, h, 0);
  parts.push(ceil);

  const plinth = new THREE.BoxGeometry(w, 0.13, 0.22);
  plinth.translate(0, 0.065, -d / 2 + 0.11);
  parts.push(plinth);

  // Pilasters: shallow vertical ribs that give the back wall a scale reading.
  for (let i = 0; i < 5; i++) {
    const rib = new THREE.BoxGeometry(0.1, h - 0.16, 0.08);
    rib.translate(-w / 2 + (w / 4) * i, (h - 0.16) / 2 + 0.13, -d / 2 + 0.05);
    parts.push(rib);
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

function buildFrame(w: number, h: number, t: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const rail = new THREE.BoxGeometry(w + t, t, t);
    rail.translate(0, (s * h) / 2, 0);
    parts.push(rail);
    const stile = new THREE.BoxGeometry(t, h, t);
    stile.translate((s * w) / 2, 0, 0);
    parts.push(stile);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

function buildDesk(w: number, d: number, h: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const top = new THREE.BoxGeometry(w, 0.045, d);
  top.translate(0, h, 0);
  parts.push(top);
  for (const s of [-1, 1]) {
    const leg = new THREE.BoxGeometry(0.05, h, d * 0.86);
    leg.translate(s * (w / 2 - 0.09), h / 2, 0);
    parts.push(leg);
  }
  const modesty = new THREE.BoxGeometry(w * 0.9, h * 0.5, 0.03);
  modesty.translate(0, h * 0.42, -d / 2 + 0.07);
  parts.push(modesty);
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

function buildSeat(s: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const pad = new THREE.BoxGeometry(0.46 * s, 0.06 * s, 0.44 * s);
  pad.translate(0, 0.44 * s, 0);
  parts.push(pad);
  const back = new THREE.BoxGeometry(0.44 * s, 0.42 * s, 0.05 * s);
  back.rotateX(-0.12);
  back.translate(0, 0.69 * s, -0.21 * s);
  parts.push(back);
  const lift = new THREE.CylinderGeometry(0.035 * s, 0.045 * s, 0.4 * s, 8, 1);
  lift.translate(0, 0.21 * s, 0);
  parts.push(lift);
  const base = new THREE.CylinderGeometry(0.22 * s, 0.24 * s, 0.03 * s, 10, 1);
  base.translate(0, 0.015 * s, 0);
  parts.push(base);
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

function buildRack(w: number, h: number, d: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const t = 0.05;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.BoxGeometry(t, h, t);
      post.translate(sx * (w / 2 - t / 2), h / 2, sz * (d / 2 - t / 2));
      parts.push(post);
    }
  }
  for (const sy of [0, 1]) {
    const plate = new THREE.BoxGeometry(w, t, d);
    plate.translate(0, sy === 0 ? t / 2 : h - t / 2, 0);
    parts.push(plate);
  }
  // Blade shelves, set back so the indicator strips read as sitting on them.
  for (let i = 0; i < 8; i++) {
    const shelf = new THREE.BoxGeometry(w - t * 2, 0.11, d - 0.1);
    shelf.translate(0, 0.22 + i * ((h - 0.46) / 7), -0.02);
    parts.push(shelf);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

function buildTable(w: number, d: number, h: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const top = new THREE.BoxGeometry(w, 0.07, d);
  top.translate(0, h, 0);
  parts.push(top);
  const apron = new THREE.BoxGeometry(w * 0.96, 0.05, d * 0.94);
  apron.translate(0, h - 0.06, 0);
  parts.push(apron);
  for (const s of [-1, 1]) {
    const pedestal = new THREE.BoxGeometry(0.22, h - 0.08, d * 0.5);
    pedestal.translate(s * w * 0.28, (h - 0.08) / 2, 0);
    parts.push(pedestal);
    const foot = new THREE.BoxGeometry(0.4, 0.04, d * 0.72);
    foot.translate(s * w * 0.28, 0.02, 0);
    parts.push(foot);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

/** Sample a curve into a flat array once, so the loop never allocates a Vector3. */
export function sampleCurve(curve: THREE.Curve<THREE.Vector3>, steps: number): Float32Array {
  const out = new Float32Array((steps + 1) * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    curve.getPoint(i / steps, p);
    out[i * 3] = p.x;
    out[i * 3 + 1] = p.y;
    out[i * 3 + 2] = p.z;
  }
  return out;
}

/** Read a sampled curve at 0..1 with linear interpolation, into `target`. */
export function readSample(samples: Float32Array, u: number, target: THREE.Vector3): THREE.Vector3 {
  const steps = samples.length / 3 - 1;
  const x = clamp01(u) * steps;
  const i = Math.min(steps - 1, Math.floor(x));
  const f = x - i;
  const a = i * 3;
  const b = a + 3;
  return target.set(
    lerp(samples[a], samples[b], f),
    lerp(samples[a + 1], samples[b + 1], f),
    lerp(samples[a + 2], samples[b + 2], f),
  );
}
