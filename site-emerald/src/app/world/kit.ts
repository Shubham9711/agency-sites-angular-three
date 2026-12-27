import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FOG_COLOR, PALETTE } from './stage';

/**
 * Procedural parts for the firm's floor after hours. No model files, no image
 * files: screen content is either emissive geometry or a canvas texture
 * generated here, and the shadows under the furniture are a canvas gradient.
 *
 * Realism in this design comes from light and material, not from polygon
 * count:
 *
 *   - every room is lit by practicals you can see in frame - a brass pendant
 *     over the table, task lamps on the desks, the screens themselves - and
 *     the ambient terms are deliberately weak so those lamps do the work;
 *   - surfaces are physically plausible: dark walnut at roughness 0.52 and
 *     metalness 0, brushed brass at 0.30/0.95, lacquer at 0.45/0.25, bottle
 *     glass with a clearcoat and almost no body;
 *   - the floor is a shadow catcher with a low enough roughness to hold the
 *     smear of a lamp, and every piece of furniture also drops a painted
 *     contact shadow, because a shadow map alone never darkens the last
 *     centimetre where an object meets the floor.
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

/** A hanging brass pendant: the room's main practical, visible in frame. */
export type Fixture = THREE.Group & { core: THREE.Mesh; light: THREE.PointLight };

/** A task lamp on a desk: shade, arm, and a shadow-casting spot underneath. */
export type TaskLamp = THREE.Group & { core: THREE.Mesh; light: THREE.SpotLight };

export type Ground = {
  scene: THREE.Scene;
  /** Everything a station builds hangs off this, so one transform moves the lot. */
  root: THREE.Group;
  /** Warm key, high and to one side; the only shadow-casting directional. */
  key: THREE.DirectionalLight;
  /** Back light; drives the edge contrast that keeps the middle of frame calm. */
  rim: THREE.DirectionalLight;
  /** Cool spill from the glazed bay: the city, not a lamp. */
  window: THREE.DirectionalLight;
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
  /** Walls and ceiling: matte emerald-graphite plaster. */
  shell: THREE.MeshStandardMaterial;
  /** Floor plate: dark stone, polished just enough to hold a lamp smear. */
  plate: THREE.MeshStandardMaterial;
  /** Dark walnut: desks, tables, rack bodies, plinths. */
  deck: THREE.MeshStandardMaterial;
  /** Brushed brass: trim, rails, bezels, mullions, lamp arms. */
  metal: THREE.MeshStandardMaterial;
  /** Near-black lacquer for anything that frames a screen. */
  case: THREE.MeshStandardMaterial;
  /** Partition glass, faintly bottle-green, with a real clearcoat. */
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
  /** Additive volume for projected shells. */
  holo: THREE.MeshBasicMaterial;
  /** White lit base, so `instanceColor` tints a physical part. */
  tint: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  /** Lamp shade interiors and filament discs: the visible sources. */
  lamp: THREE.MeshStandardMaterial;
  data: THREE.MeshStandardMaterial;
  alert: THREE.MeshStandardMaterial;
  mote: THREE.PointsMaterial;
  spark: THREE.PointsMaterial;
  /** Chart and sparkline strokes. */
  trace: THREE.LineBasicMaterial;
  /** Painted contact shadow under furniture. */
  contact: THREE.MeshBasicMaterial;
};

/** Warm filament colour: the lamps are tungsten, not the room accent. */
const FILAMENT = '#ffcf8f';

export class Kit {
  readonly pool = new Pool();
  readonly accent: THREE.Color;
  readonly mats: Mats;
  private cache = new Map<string, THREE.BufferGeometry>();
  private grid?: THREE.Texture;
  private blot?: THREE.Texture;

  constructor(accent: string) {
    this.accent = new THREE.Color(accent);
    const p = this.pool;
    const hot = this.accent;

    this.mats = {
      shell: p.m(
        new THREE.MeshStandardMaterial({
          // A shade above --color-night-2: a wall that matched the page colour
          // exactly would read as a hole rather than as plaster.
          color: 0x10251e,
          roughness: 0.95,
          metalness: 0.0,
          envMapIntensity: 0.4,
        }),
      ),
      plate: p.m(
        new THREE.MeshStandardMaterial({
          // Dark stone rather than --color-soil itself: the floor has to be
          // light enough to show a lamp pool and a contact shadow on it.
          color: 0x12231d,
          roughness: 0.44,
          metalness: 0.16,
          // The floor is the one surface allowed to reflect the room, so a
          // lamp leaves a smear on it instead of a flat patch.
          envMapIntensity: 1.1,
        }),
      ),
      deck: p.m(
        new THREE.MeshStandardMaterial({
          color: 0x2b1d14,
          roughness: 0.52,
          metalness: 0.0,
          envMapIntensity: 0.6,
        }),
      ),
      metal: p.m(
        new THREE.MeshStandardMaterial({
          color: 0x9a7b43,
          roughness: 0.3,
          metalness: 0.95,
          envMapIntensity: 1.25,
        }),
      ),
      case: p.m(
        new THREE.MeshStandardMaterial({
          color: 0x0a1512,
          roughness: 0.45,
          metalness: 0.25,
          envMapIntensity: 0.7,
        }),
      ),
      glass: p.m(
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(PALETTE.water),
          roughness: 0.03,
          metalness: 0,
          transparent: true,
          opacity: 0.07,
          side: THREE.DoubleSide,
          depthWrite: false,
          clearcoat: 1,
          clearcoatRoughness: 0.03,
          ior: 1.5,
          reflectivity: 0.42,
          envMapIntensity: 1.1,
        }),
      ),
      screen: p.m(new THREE.MeshBasicMaterial({ color: 0x2f4a44, map: this.gridTexture(p) })),
      screenDim: p.m(new THREE.MeshBasicMaterial({ color: 0x16302a, map: this.gridTexture(p) })),
      emit: p.m(new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })),
      holo: p.m(
        new THREE.MeshBasicMaterial({
          color: hot.clone(),
          transparent: true,
          opacity: 0.13,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
      tint: p.m(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.5,
          metalness: 0.15,
          envMapIntensity: 0.8,
        }),
      ),
      accent: p.m(
        new THREE.MeshStandardMaterial({
          color: hot,
          roughness: 0.34,
          metalness: 0.1,
          emissive: hot.clone(),
          emissiveIntensity: 2.4,
        }),
      ),
      lamp: p.m(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(FILAMENT),
          roughness: 0.4,
          metalness: 0,
          emissive: new THREE.Color(FILAMENT),
          emissiveIntensity: 3.0,
        }),
      ),
      data: p.m(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(PALETTE.water),
          roughness: 0.3,
          metalness: 0,
          emissive: new THREE.Color(PALETTE.water),
          emissiveIntensity: 1.5,
        }),
      ),
      alert: p.m(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(PALETTE.lantern),
          roughness: 0.34,
          metalness: 0,
          emissive: new THREE.Color(PALETTE.lantern),
          emissiveIntensity: 1.9,
        }),
      ),
      // Dust in a lamp beam is the cheapest realism there is, so it is warm
      // and always moving.
      mote: p.m(
        new THREE.PointsMaterial({
          color: new THREE.Color(FILAMENT),
          size: 0.028,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
      spark: p.m(
        new THREE.PointsMaterial({
          color: hot.clone().multiplyScalar(1.5),
          size: 0.048,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.78,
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
      contact: p.m(
        new THREE.MeshBasicMaterial({
          map: this.blotTexture(p),
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        }),
      ),
    };
  }

  /* --- scene scaffold ---------------------------------------------------- */

  /**
   * The night shell: fog, a weak hemisphere, a warm key, an accent rim and a
   * cool spill from the glazed bay. All four are deliberately low - together
   * they only lift the room off black, and the practicals in each station
   * supply the actual light.
   */
  stage(fogDensity = 0.05): Ground {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(FOG_COLOR, fogDensity);

    const root = new THREE.Group();
    scene.add(root);

    const hemi = new THREE.HemisphereLight(
      new THREE.Color(PALETTE.bark),
      new THREE.Color(PALETTE.deep),
      0.34,
    );
    scene.add(hemi);

    // Warm, from high and to one side: the corridor light outside the room.
    const key = new THREE.DirectionalLight(new THREE.Color(0xffd9a8), 0.62);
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
    key.shadow.radius = 4;
    scene.add(key);

    // Behind and low: separates silhouettes from the fog at the frame edges
    // while leaving the middle of the picture quiet enough to read copy over.
    const rim = new THREE.DirectionalLight(this.accent.clone(), 0.34);
    rim.position.set(4.5, 1.8, -6);
    scene.add(rim);

    // The city through the glazed bay. Cool, so the warm practicals read warm.
    const windowLight = new THREE.DirectionalLight(new THREE.Color(0x7fc9b4), 0.2);
    windowLight.position.set(6, 3.4, 4);
    scene.add(windowLight);

    return { scene, root, key, rim, hemi, window: windowLight };
  }

  /** Flat shadow-catching floor under a station. Big enough to vanish into the fog. */
  floor(radius = 14): THREE.Mesh {
    const mesh = new THREE.Mesh(
      this.geo(`floor:${radius}`, () => new THREE.CircleGeometry(radius, 44)),
      this.mats.plate,
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * A painted contact shadow: a soft radial blot laid on the floor under a
   * piece of furniture. A shadow map resolves the cast shadow but always
   * leaves the join between leg and floor too bright; this darkens it.
   */
  contact(w = 2, d = 1.2, opacity = 0.9): THREE.Mesh {
    const parts = this.contactParts();
    // Cloned, because opacity is per-blot and the shared material is used by
    // the instanced sets. The pool owns the clone, so dispose stays exhaustive.
    const material = this.pool.m(parts.material.clone());
    material.opacity = opacity;
    const mesh = new THREE.Mesh(parts.geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(w, d, 1);
    mesh.position.y = 0.004;
    mesh.renderOrder = 1;
    return mesh;
  }

  /**
   * The same blot as geometry plus material, so a station can instance one per
   * piece of furniture and move them with it. Opacity is then shared across the
   * whole set, which is fine: they all sit on the same floor.
   */
  contactParts(): { geometry: THREE.BufferGeometry; material: THREE.MeshBasicMaterial } {
    return {
      geometry: this.geo('blot', () => new THREE.PlaneGeometry(1, 1, 1, 1)),
      material: this.mats.contact,
    };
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

  /**
   * The pendant over the table: a brass shade on a drop rod, with a warm
   * filament disc inside it and a point light at the mouth. The shade is a
   * real cone, open at the bottom, so the light reads as coming out of
   * something rather than from nowhere.
   */
  fixture(radius = 0.26, intensity = 7, distance = 10): Fixture {
    const group = new THREE.Group() as Fixture;

    const shade = new THREE.Mesh(
      this.geo(`shade:${radius}`, () => {
        const g = new THREE.ConeGeometry(radius, radius * 1.05, 20, 1, true);
        g.translate(0, -radius * 0.52, 0);
        return g;
      }),
      this.mats.metal,
    );
    shade.castShadow = true;
    group.add(shade);

    // Filament disc at the mouth of the shade: this is what bloom catches.
    const core = new THREE.Mesh(
      this.geo(`filament:${radius}`, () => {
        const g = new THREE.CircleGeometry(radius * 0.62, 18);
        g.rotateX(Math.PI / 2);
        return g;
      }),
      this.mats.lamp,
    );
    core.position.y = -radius * 1.0;
    group.add(core);

    const rod = new THREE.Mesh(this.barGeo(0.018), this.mats.metal);
    rod.scale.y = 0.6;
    rod.position.y = 0.3;
    group.add(rod);

    const light = new THREE.PointLight(new THREE.Color(FILAMENT), intensity, distance, 2);
    light.position.y = -radius * 1.1;
    group.add(light);

    group.core = core;
    group.light = light;
    return group;
  }

  /**
   * A desk lamp: weighted base, brass arm, shade, and a shadow-casting spot
   * pointing down and forward. This is the light that actually models the
   * desk surface in most of these rooms.
   */
  taskLamp(intensity = 9, shadows = true): TaskLamp {
    const group = new THREE.Group() as TaskLamp;

    const body = new THREE.Mesh(this.geo('lampBody', () => buildLampBody()), this.mats.metal);
    body.castShadow = true;
    group.add(body);

    const core = new THREE.Mesh(
      this.geo('lampCore', () => {
        const g = new THREE.CircleGeometry(0.075, 14);
        g.rotateX(Math.PI / 2);
        return g;
      }),
      this.mats.lamp,
    );
    core.position.set(0.17, 0.46, 0);
    group.add(core);

    const light = new THREE.SpotLight(
      new THREE.Color(FILAMENT),
      intensity,
      6.5,
      0.85,
      0.75,
      1.6,
    );
    light.position.set(0.17, 0.45, 0);
    light.target.position.set(0.42, 0, 0.1);
    group.add(light);
    group.add(light.target);
    if (shadows) {
      light.castShadow = true;
      light.shadow.mapSize.set(512, 512);
      light.shadow.camera.near = 0.1;
      light.shadow.camera.far = 6;
      light.shadow.bias = -0.002;
      light.shadow.normalBias = 0.02;
      light.shadow.radius = 3;
    }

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
    mesh.receiveShadow = shadow;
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
    this.blot = undefined;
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
   * One tileable cell, drawn once: a warm off-white field with darker rules and
   * a scanline. Repeated through the UVs it reads as the pixel grid of a large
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
      ctx.fillStyle = '#e4ddcd';
      ctx.fillRect(0, 0, N, N);
      ctx.fillStyle = 'rgba(8,26,21,0.58)';
      ctx.fillRect(0, 0, N, 1);
      ctx.fillRect(0, 0, 1, N);
      ctx.fillStyle = 'rgba(8,26,21,0.24)';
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

  /** Soft elliptical blot, black in the middle and transparent at the edge. */
  private blotTexture(p: Pool): THREE.Texture {
    if (this.blot) return this.blot;
    const N = 128;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      g.addColorStop(0, 'rgba(0,0,0,0.82)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.44)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, N, N);
    }
    const tex = p.x(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    this.blot = tex;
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

/** Weighted base, two-section arm and a shade: one merged brass body. */
function buildLampBody(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const base = new THREE.CylinderGeometry(0.1, 0.115, 0.03, 16, 1);
  base.translate(0, 0.015, 0);
  parts.push(base);

  const lower = new THREE.BoxGeometry(0.022, 0.32, 0.022);
  lower.rotateZ(0.26);
  lower.translate(-0.04, 0.17, 0);
  parts.push(lower);

  const upper = new THREE.BoxGeometry(0.022, 0.3, 0.022);
  upper.rotateZ(-0.78);
  upper.translate(0.07, 0.4, 0);
  parts.push(upper);

  const shade = new THREE.ConeGeometry(0.095, 0.11, 16, 1, true);
  shade.rotateZ(0.2);
  shade.translate(0.17, 0.5, 0);
  parts.push(shade);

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
