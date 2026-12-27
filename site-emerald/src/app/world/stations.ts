import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SceneKey } from '../data/story';
import { PALETTE } from './stage';
import type { Fixture, TaskLamp } from './kit';
import {
  CL,
  CL2,
  Kit,
  M4,
  QI,
  QT,
  SC,
  TAU,
  V3,
  clamp01,
  easeOut,
  grow,
  lerp,
  readSample,
  reveal,
  rng,
  sampleCurve,
  smoothstep,
} from './kit';

/**
 * The seven rooms of the floor, after hours.
 *
 * Each one is a short visual story: `local` (0..1 inside the station) drives the
 * plot, `t` (elapsed seconds) drives the life - the things that keep moving
 * whether the visitor scrolls or not. Every room is composed slightly off
 * centre, alternating sides, because cream copy sits over the middle of this
 * canvas.
 *
 * Every room is lit the same way: a brass pendant on a drop rod that never
 * hangs quite still, one or two task lamps throwing a shadow-casting pool over
 * the working surface, and the screens. Nothing in frame is lit by a source the
 * visitor cannot see. Furniture drops both a mapped shadow and a painted
 * contact blot, because the first alone never closes the last centimetre where
 * an object meets the floor.
 *
 * Budgets: procedural geometry only, one deterministic seed per station,
 * roughly 10-24 draw calls, and a `dispose()` that frees every buffer it made.
 */

export type StationScene = {
  scene: THREE.Scene;
  view: { pos: readonly [number, number, number]; look: readonly [number, number, number] };
  update(local: number, t: number): void;
  dispose(): void;
};

/**
 * Shared Euler scratch, deliberately YXZ.
 *
 * Nearly every placement here is "pitch the part in its own frame, then swing
 * it into the room". three applies Euler components right to left, so the
 * default XYZ would apply the yaw first and then tilt about a *world* axis -
 * which leaves a panel square at 0 degrees and sheared at 90.
 */
const EU = new THREE.Euler(0, 0, 0, 'YXZ');

/**
 * Brightness an unlit element has to reach to clear the bloom threshold.
 *
 * Bloom runs on the linear buffer, before tone mapping, so the gate is linear
 * luminance (threshold 0.62, see stage.ts). Terracotta is the dimmest accent in
 * the After Hours palette, at a linear luminance of 0.28, so HOT is sized for
 * it: 0.28 * 2.8 = 0.78, clear of the gate, while brass at 0.40 and pale gold
 * at 0.56 go well past it. Anything left near 1.0 or below stays a flat
 * graphic - screen panels, body rows and unselected cards are deliberately in
 * that second group, which is what keeps cream copy readable over this canvas.
 *
 * The bulk surfaces cannot bloom whatever the lamps do: dark walnut sits at a
 * linear luminance of 0.014 and the emerald plaster at 0.012, so even directly
 * under a task lamp a desk top lands near 0.18.
 */
const HOT = 2.8;

/** Pendant candela. The bulk surfaces are dark enough that this cannot bloom. */
const PENDANT = 12;

/** Task-lamp candela: a hot pool on the desk, gone again two metres out. */
const TASK = 4;

/** Unlit state for anything that lights up: cold, dark bottle green. */
const OFF = new THREE.Color(0x142822);
const CREAM = new THREE.Color(PALETTE.cream);
const DATA = new THREE.Color(PALETTE.water);
const ALERT = new THREE.Color(PALETTE.lantern);
const GLOW = new THREE.Color(PALETTE.glow);
const ROSE = new THREE.Color(PALETTE.blossom);

/** Two detuned sines: the barely-there drift of a real luminaire. */
const breath = (t: number, phase: number) =>
  0.9 + 0.07 * Math.sin(t * 0.9 + phase) + 0.03 * Math.sin(t * 2.7 + phase * 1.7);

/** Axis-aligned instance placement, allocation free. */
function place(
  mesh: THREE.InstancedMesh,
  i: number,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
) {
  M4.compose(
    V3.set(x, y, z),
    QI,
    SC.set(Math.max(1e-4, sx), Math.max(1e-4, sy), Math.max(1e-4, sz)),
  );
  mesh.setMatrixAt(i, M4);
}

/** The same with a YXZ rotation. */
function placeR(
  mesh: THREE.InstancedMesh,
  i: number,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  sx: number,
  sy: number,
  sz: number,
) {
  EU.set(rx, ry, rz);
  QT.setFromEuler(EU);
  M4.compose(
    V3.set(x, y, z),
    QT,
    SC.set(Math.max(1e-4, sx), Math.max(1e-4, sy), Math.max(1e-4, sz)),
  );
  mesh.setMatrixAt(i, M4);
}

/**
 * The lighting rig and architecture every room shares: a shadow-catching
 * floor, a two-wall shell, a glazed bay on one side, and a brass pendant hung
 * on a drop rod. `side` is which side of the frame the glass stands on; the
 * solid wall takes the other.
 *
 * The returned `Shell` owns the room's light. Task lamps are registered with
 * it so each practical breathes on its own detuned clock, the pendant swings a
 * fraction of a degree for ever, and the shared screen grid drifts a scanline.
 * That is the motion floor: it runs at any scroll position, in every room,
 * before a single narrative beat has fired.
 */
type Shell = {
  pendant: Fixture;
  /** Register a task lamp so it breathes with the rest of the room. */
  hold(lamp: TaskLamp, phase: number): TaskLamp;
  update(t: number): void;
};

function enclose(kit: Kit, root: THREE.Group, side: 1 | -1): Shell {
  root.add(kit.floor(14));
  root.add(kit.room(9.6, 3.5, 7.6, side === 1 ? -1 : 1));

  // Glazed bay, angled so it catches the window light at the edge of frame
  // rather than veiling the room behind it.
  const bay = new THREE.Group();
  bay.position.set(side * 3.0, 0, 1.9);
  bay.rotation.y = side * -0.5;
  root.add(bay);

  const pane = kit.partition(3.6, 3.3);
  pane.position.y = 1.66;
  bay.add(pane);

  const mullions = kit.instanced(kit.barGeo(0.06), kit.mats.metal, 4, false);
  bay.add(mullions);
  for (let i = 0; i < 4; i++) place(mullions, i, -1.8 + i * 1.2, 1.66, 0, 1, 3.3, 1);
  mullions.instanceMatrix.needsUpdate = true;

  // The pivot sits at the ceiling and the pendant hangs below it, so rotating
  // the pivot swings the whole fitting the way a real one drifts.
  const drop = new THREE.Group();
  drop.position.set(-side * 1.7, 3.46, -0.7);
  root.add(drop);
  const pendant = kit.fixture(0.26, PENDANT, 11);
  pendant.position.y = -0.62;
  drop.add(pendant);

  const held: { lamp: TaskLamp; ph: number; base: number }[] = [];
  const grid = kit.mats.screen.map;

  return {
    pendant,
    hold(lamp, phase) {
      held.push({ lamp, ph: phase, base: lamp.light.intensity });
      return lamp;
    },
    update(t: number) {
      drop.rotation.z = Math.sin(t * 0.31) * 0.015;
      drop.rotation.x = Math.sin(t * 0.24 + 1.3) * 0.011;

      const b = breath(t, 0.4);
      kit.mats.lamp.emissiveIntensity = 2.6 * b;
      pendant.light.intensity = PENDANT * b;
      for (const h of held) h.lamp.light.intensity = h.base * breath(t, h.ph);

      // Every screen in the room shares this texture, so one line of drift
      // keeps all of them alive.
      if (grid) grid.offset.y = (t * 0.016) % 1;
    },
  };
}

/** A task lamp standing on a surface, aimed into the room and registered with
 *  the shell so it flickers with everything else. */
function deskLamp(
  kit: Kit,
  shell: Shell,
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  yaw: number,
  phase: number,
): TaskLamp {
  const lamp = kit.taskLamp(TASK);
  lamp.position.set(x, y, z);
  lamp.rotation.y = yaw;
  parent.add(lamp);
  return shell.hold(lamp, phase);
}

/** Slow air: the only thing in frame that never stops, at any scroll position. */
type Air = { update(t: number): void };

function air(kit: Kit, root: THREE.Group, rand: () => number, count = 80): Air {
  const cloud = kit.motes(count, kit.mats.mote);
  root.add(cloud.points);
  const bx = new Float32Array(count);
  const by = new Float32Array(count);
  const bz = new Float32Array(count);
  const ph = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    bx[i] = (rand() * 2 - 1) * 4.1;
    by[i] = 0.3 + rand() * 2.9;
    bz[i] = -3.2 + rand() * 5.6;
    ph[i] = rand();
  }
  return {
    update(t: number) {
      const arr = cloud.array;
      for (let i = 0; i < count; i++) {
        const o = i * 3;
        arr[o] = bx[i] + Math.sin(t * 0.17 + ph[i] * TAU) * 0.26;
        arr[o + 1] = by[i] + ((t * 0.035 + ph[i]) % 1) * 0.5;
        arr[o + 2] = bz[i] + Math.cos(t * 0.13 + ph[i] * 7.7) * 0.26;
      }
      cloud.attr.needsUpdate = true;
    },
  };
}

/* ==========================================================================
   01 training - a screen wall comes up, the room fills, and the material
   arrives on the board slide by slide while the seats light up.
   ========================================================================== */
function trainingStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.052);
  const rand = rng(1301);
  const shell = enclose(kit, root, 1);
  const dust = air(kit, root, rand);

  const BOARD_W = 5.0;
  const BOARD_H = 1.9;
  const BOARD_BASE = 0.86;
  const PAN = BOARD_W + 0.5;

  // Pivot at the bottom edge, so a scale on y is the wall rising out of the floor.
  const board = new THREE.Group();
  board.position.set(0, BOARD_BASE, -3.66);
  root.add(board);
  const face = kit.screen(BOARD_W, BOARD_H, 26, 10);
  face.position.y = BOARD_H / 2;
  board.add(face);
  const bezel = kit.frame(BOARD_W + 0.12, BOARD_H + 0.12, 0.06);
  bezel.position.set(0, BOARD_H / 2, 0.012);
  board.add(bezel);

  // Three slides of six elements. [cx, cy, w, h, kind] in board-local space;
  // kind 0 heading, 1 body row, 2 data block.
  const SLIDE: number[][] = [
    [-1.2, 0.56, 2.1, 0.13, 0],
    [-1.35, 0.26, 1.7, 0.055, 1],
    [-1.45, 0.08, 1.5, 0.055, 1],
    [-1.25, -0.1, 1.9, 0.055, 1],
    [1.42, 0.06, 1.5, 0.88, 2],
    [-1.6, -0.5, 1.0, 0.08, 0],

    [0.0, 0.58, 3.4, 0.13, 0],
    [-1.5, 0.28, 1.4, 0.055, 1],
    [1.0, 0.28, 1.6, 0.055, 1],
    [-1.3, -0.12, 1.8, 0.4, 2],
    [1.1, -0.12, 1.5, 0.4, 2],
    [-1.75, -0.52, 0.7, 0.08, 0],

    [-1.1, 0.56, 2.3, 0.13, 0],
    [-1.5, 0.22, 1.4, 0.055, 1],
    [-1.3, 0.04, 1.8, 0.055, 1],
    [0.95, 0.18, 1.8, 0.62, 2],
    [-1.45, -0.26, 1.5, 0.055, 1],
    [1.5, -0.46, 1.0, 0.1, 0],
  ];
  const content = kit.instanced(kit.slabGeo(0.014), kit.mats.emit, SLIDE.length, true, false);
  const deck = new THREE.Group();
  deck.position.set(0, BOARD_BASE + BOARD_H / 2, -3.62);
  deck.add(content);
  root.add(deck);

  // Two rows of three desks, each with a seat and an engagement indicator.
  const SEATS = 6;
  const desks = kit.instanced(kit.deskGeo(1.15, 0.6, 0.72), kit.mats.deck, SEATS);
  const chairs = kit.instanced(kit.seatGeo(0.9), kit.mats.deck, SEATS);
  const dots = kit.instanced(kit.slabGeo(0.012), kit.mats.emit, SEATS, true, false);
  root.add(desks);
  root.add(chairs);
  root.add(dots);
  const dx = new Float32Array(SEATS);
  const dz = new Float32Array(SEATS);
  const dph = new Float32Array(SEATS);
  for (let i = 0; i < SEATS; i++) {
    dx[i] = -1.45 + (i % 3) * 1.45;
    dz[i] = -1.55 + Math.floor(i / 3) * 1.45;
    dph[i] = rand() * TAU;
  }

  // Contact blots that travel with the desks as they drop in. The plane is
  // laid flat, so local +y runs to world -z.
  const cp = kit.contactParts();
  const blots = kit.instanced(cp.geometry, cp.material, SEATS, false, false);
  blots.rotation.x = -Math.PI / 2;
  blots.position.y = 0.006;
  blots.renderOrder = 1;
  root.add(blots);

  // The presenter's console, with the lamp that actually models this corner.
  const podium = kit.desk(0.95, 0.55, 0.78);
  podium.position.set(2.45, 0, -0.95);
  podium.rotation.y = -0.5;
  root.add(podium);
  const podiumBlot = kit.contact(1.6, 1.1, 0.85);
  podiumBlot.position.set(2.45, 0.006, -0.95);
  root.add(podiumBlot);
  deskLamp(kit, shell, root, 2.25, 0.78, -0.78, -1.9, 1.7);

  // A pointer on the board: it never stops moving, at any scroll position.
  const pointer = kit.instanced(kit.slabGeo(0.01), kit.mats.emit, 1, true, false);
  deck.add(pointer);

  return {
    scene,
    view: { pos: [2.4, 1.75, 5.3], look: [0.82, 1.35, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = -0.05 + p * 0.1 + Math.sin(t * 0.07) * 0.025;

      const rise = easeOut(smoothstep(0, 0.17, p));
      board.scale.y = Math.max(1e-4, rise);
      kit.mats.screen.color.setRGB(0.03, 0.06, 0.05).lerp(CL2.setRGB(0.09, 0.17, 0.15), rise);

      // Slides advance: the deck pans left, and within the live slide the
      // material arrives element by element.
      const cur = clamp01((p - 0.14) / 0.8) * 2.5;
      const pan = Math.min(cur, 2);
      for (let i = 0; i < SLIDE.length; i++) {
        const e = SLIDE[i];
        const slide = Math.floor(i / 6);
        const k = i % 6;
        const shift = (slide - pan) * PAN;
        const near = 1 - smoothstep(0.7, 2.2, Math.abs(shift));
        const on = easeOut(smoothstep(slide + k * 0.055, slide + k * 0.055 + 0.13, cur));
        place(content, i, e[0] + shift, e[1], 0, e[2] * on * near, e[3], 1);
        const kind = e[4];
        if (kind === 0) CL.copy(kit.accent).multiplyScalar(HOT);
        else if (kind === 1) CL.copy(CREAM).multiplyScalar(0.34);
        else CL.copy(DATA).multiplyScalar(1.15 + 0.18 * Math.sin(t * 1.3 + i));
        content.setColorAt(i, CL.multiplyScalar(near * (0.2 + 0.8 * on)));
      }
      content.instanceMatrix.needsUpdate = true;
      if (content.instanceColor) content.instanceColor.needsUpdate = true;

      for (let i = 0; i < SEATS; i++) {
        const a = easeOut(smoothstep(0.04 + i * 0.045, 0.34 + i * 0.045, p));
        const drop = (1 - a) * 1.1;
        place(desks, i, dx[i], -drop, dz[i], 1, 1, 1);
        place(blots, i, dx[i], -(dz[i] + 0.12), 0, 1.7 * a, 1.2 * a, 1);
        placeR(
          chairs,
          i,
          dx[i] + Math.sin(dph[i]) * 0.1,
          -drop,
          dz[i] + 0.62,
          0,
          Math.PI + Math.sin(t * 0.25 + dph[i]) * 0.07,
          0,
          1,
          1,
          1,
        );

        // Engagement: each indicator warms from cold to the room accent and
        // then keeps its own slow blink.
        const engage = smoothstep(0.26 + i * 0.07, 0.56 + i * 0.07, p);
        const blink = 0.62 + 0.38 * Math.max(0, Math.sin(t * 1.4 + dph[i] * 2.1));
        place(dots, i, dx[i] + 0.36, 0.81 - drop, dz[i] + 0.1, 0.13, 0.085, 1);
        CL.copy(OFF).lerp(kit.accent, engage).multiplyScalar(lerp(0.25, HOT, engage * blink));
        dots.setColorAt(i, CL);
      }
      desks.instanceMatrix.needsUpdate = true;
      chairs.instanceMatrix.needsUpdate = true;
      dots.instanceMatrix.needsUpdate = true;
      blots.instanceMatrix.needsUpdate = true;
      if (dots.instanceColor) dots.instanceColor.needsUpdate = true;

      // Ambient life: the pointer wanders the board whatever the scroll does.
      place(
        pointer,
        0,
        Math.sin(t * 0.47) * 1.85 + Math.sin(t * 0.21 + 1.1) * 0.45,
        Math.sin(t * 0.33 + 2.2) * 0.42,
        0.02,
        0.05,
        0.05,
        1,
      );
      CL.copy(kit.accent).multiplyScalar(HOT * rise * (0.7 + 0.3 * Math.sin(t * 3.1)));
      pointer.setColorAt(0, CL);
      pointer.instanceMatrix.needsUpdate = true;
      if (pointer.instanceColor) pointer.instanceColor.needsUpdate = true;

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

/* ==========================================================================
   02 warroom - option cards lift off the table, each gets a score, most get
   struck through, and the one that survives lights.
   ========================================================================== */
function warroomStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.05);
  const rand = rng(2029);
  const shell = enclose(kit, root, -1);
  const dust = air(kit, root, rand);

  const table = kit.table(2.7, 1.5, 0.78);
  table.position.set(-0.1, 0, -0.3);
  root.add(table);
  const tableBlot = kit.contact(3.5, 2.1, 0.95);
  tableBlot.position.set(-0.1, 0.006, -0.3);
  root.add(tableBlot);

  // Two lamps on the table: the room is lit by the work, not by the ceiling.
  deskLamp(kit, shell, root, -1.3, 0.79, 0.12, 0.5, 2.3);
  deskLamp(kit, shell, root, 1.05, 0.79, -0.72, 2.5, 4.1);

  // A sweep across the working surface, running whatever the scroll does.
  const sweep = kit.instanced(kit.slabGeo(0.008), kit.mats.emit, 1, true, false);
  sweep.rotation.x = -Math.PI / 2;
  sweep.position.set(-0.1, 0.792, -0.3);
  root.add(sweep);

  // The tabletop itself is a display: the room's working surface.
  const surface = kit.screen(2.4, 1.28, 12, 7, true);
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(-0.1, 0.785, -0.3);
  root.add(surface);

  const CHAIRS = 6;
  const chairs = kit.instanced(kit.seatGeo(0.92), kit.mats.deck, CHAIRS);
  root.add(chairs);
  for (let i = 0; i < CHAIRS; i++) {
    const s = i < 3 ? 1 : -1;
    const x = -1.05 + (i % 3) * 0.95;
    placeR(chairs, i, x, 0, -0.3 + s * 1.15, 0, s > 0 ? Math.PI : 0, 0, 1, 1, 1);
  }
  chairs.instanceMatrix.needsUpdate = true;

  // Nine candidates in a 3x3 above the table. Scores are fixed by the seed, so
  // the same option wins for every visitor.
  const CARDS = 9;
  const CARD_W = 0.78;
  const CARD_H = 0.5;
  const cards = kit.instanced(kit.slabGeo(0.018), kit.mats.emit, CARDS, true, false);
  const scores = kit.instanced(kit.slabGeo(0.014), kit.mats.emit, CARDS, true, false);
  const strikes = kit.instanced(kit.slabGeo(0.014), kit.mats.emit, CARDS, true, false);
  root.add(cards);
  root.add(scores);
  root.add(strikes);

  const cx = new Float32Array(CARDS);
  const cy = new Float32Array(CARDS);
  const cz = new Float32Array(CARDS);
  const cph = new Float32Array(CARDS);
  const value = new Float32Array(CARDS);
  for (let i = 0; i < CARDS; i++) {
    cx[i] = -1.15 + (i % 3) * 1.15;
    cy[i] = 1.28 + Math.floor(i / 3) * 0.62;
    cz[i] = -0.55 + (i % 2) * 0.18;
    cph[i] = rand() * TAU;
    value[i] = 0.22 + rand() * 0.74;
  }
  let best = 0;
  for (let i = 1; i < CARDS; i++) if (value[i] > value[best]) best = i;
  // Strike order: the weakest candidates fall first.
  const order = new Float32Array(CARDS);
  {
    const idx: number[] = [];
    for (let i = 0; i < CARDS; i++) idx.push(i);
    idx.sort((a, b) => value[a] - value[b]);
    for (let rank = 0; rank < idx.length; rank++) order[idx[rank]] = rank / CARDS;
  }

  const halo = new THREE.Mesh(kit.ringGeo(0.46, 0.012), kit.mats.accent);
  halo.position.set(cx[best], cy[best], cz[best] + 0.03);
  root.add(halo);

  return {
    scene,
    view: { pos: [-2.9, 1.95, 5.1], look: [-0.92, 1.35, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = 0.06 - p * 0.12 + Math.sin(t * 0.06) * 0.03;

      const scored = smoothstep(0.3, 0.58, p);
      const win = easeOut(smoothstep(0.78, 0.97, p));

      for (let i = 0; i < CARDS; i++) {
        const lift = easeOut(smoothstep(0.02 + i * 0.026, 0.3 + i * 0.026, p));
        const struck =
          i === best ? 0 : easeOut(smoothstep(0.58 + order[i] * 0.16, 0.72 + order[i] * 0.16, p));
        const chosen = i === best ? win : 0;

        const bob = Math.sin(t * 0.7 + cph[i]) * 0.035 * lift;
        const y = lerp(0.84, cy[i], lift) + bob - struck * 0.22 + chosen * 0.26;
        const yaw = Math.sin(t * 0.3 + cph[i]) * 0.1 * lift;
        const s = lift * (1 - 0.18 * struck) * (1 + 0.1 * chosen);

        // A live candidate is a flat graphic; only the selected one glows.
        const level = lerp(0.55, HOT, chosen * (0.88 + 0.12 * Math.sin(t * 1.9))) * (1 - 0.7 * struck);
        placeR(cards, i, cx[i], y, cz[i], 0, yaw, 0, CARD_W * s, CARD_H * s, 1);
        CL.copy(OFF).lerp(kit.accent, 0.3 + 0.55 * (1 - struck)).multiplyScalar(lift * level);
        cards.setColorAt(i, CL);

        // Score bar under each card, filling once the candidates are valued.
        const fill = scored * value[i] * lift;
        place(
          scores,
          i,
          cx[i] - (CARD_W * s) / 2 + (CARD_W * s * fill) / 2,
          y - CARD_H * s * 0.62,
          cz[i],
          CARD_W * s * fill,
          0.045,
          1,
        );
        CL.copy(DATA).lerp(kit.accent, value[i]).multiplyScalar(lerp(0.3, 1.5, fill));
        scores.setColorAt(i, CL);

        // The strike itself: a rule drawn across the card, left to right.
        placeR(
          strikes,
          i,
          cx[i] - (CARD_W * s * (1 - struck)) / 2,
          y,
          cz[i] + 0.02,
          0,
          yaw,
          0.1,
          CARD_W * s * struck,
          0.028,
          1,
        );
        CL.copy(ROSE).multiplyScalar(1.6 * struck);
        strikes.setColorAt(i, CL);
      }
      cards.instanceMatrix.needsUpdate = true;
      scores.instanceMatrix.needsUpdate = true;
      strikes.instanceMatrix.needsUpdate = true;
      if (cards.instanceColor) cards.instanceColor.needsUpdate = true;
      if (scores.instanceColor) scores.instanceColor.needsUpdate = true;
      if (strikes.instanceColor) strikes.instanceColor.needsUpdate = true;

      halo.position.y = cy[best] + Math.sin(t * 0.7 + cph[best]) * 0.035 + win * 0.26;
      halo.scale.setScalar(Math.max(1e-4, win * (1 + 0.03 * Math.sin(t * 2.3))));
      halo.rotation.z = t * 0.35;
      kit.mats.accent.emissiveIntensity = 1.0 + 2.4 * win;
      kit.mats.screenDim.color.setRGB(0.02, 0.05, 0.04).lerp(CL2.setRGB(0.06, 0.13, 0.11), scored);

      const u = (t * 0.12) % 1;
      place(sweep, 0, -1.15 + u * 2.3, 0, 0, 0.022, 1.2, 1);
      CL.copy(kit.accent).multiplyScalar(1.4 * Math.sin(u * Math.PI));
      sweep.setColorAt(0, CL);
      sweep.instanceMatrix.needsUpdate = true;
      if (sweep.instanceColor) sweep.instanceColor.needsUpdate = true;

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

/* ==========================================================================
   03 engine - racks and indicator strips behind, a staged pipeline in front
   with packets running it, and a throughput readout that climbs.
   ========================================================================== */
function engineStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.062);
  const rand = rng(3407);
  const shell = enclose(kit, root, 1);
  const dust = air(kit, root, rand);

  const RACKS = 5;
  const SHELVES = 8;
  const RACK_H = 2.15;
  const RACK_D = 0.62;
  const racks = kit.instanced(kit.rackGeo(0.9, RACK_H, RACK_D), kit.mats.deck, RACKS);
  root.add(racks);
  const rackX = new Float32Array(RACKS);
  for (let i = 0; i < RACKS; i++) {
    rackX[i] = -2.7 + i * 1.0;
    place(racks, i, rackX[i], 0, -2.75, 1, 1, 1);
  }
  racks.instanceMatrix.needsUpdate = true;
  const rackBlot = kit.contact(6.4, 1.6, 0.9);
  rackBlot.position.set(-0.7, 0.006, -2.72);
  root.add(rackBlot);

  const STRIPS = RACKS * SHELVES;
  const SHELF_STEP = (RACK_H - 0.46) / (SHELVES - 1);
  const strips = kit.instanced(kit.slabGeo(0.012), kit.mats.emit, STRIPS, true, false);
  root.add(strips);
  const sPhase = new Float32Array(STRIPS);
  const sRate = new Float32Array(STRIPS);
  const sWarn = new Float32Array(STRIPS);
  for (let i = 0; i < STRIPS; i++) {
    sPhase[i] = rand() * TAU;
    sRate[i] = 1.2 + rand() * 4.4;
    sWarn[i] = rand();
  }

  // The pipeline: six staged nodes, a conduit between them, packets on it.
  const STAGES = 6;
  const path: THREE.Vector3[] = [
    new THREE.Vector3(-2.75, 0.78, 1.5),
    new THREE.Vector3(-1.6, 0.98, 0.95),
    new THREE.Vector3(-0.45, 0.8, 0.45),
    new THREE.Vector3(0.7, 1.02, -0.1),
    new THREE.Vector3(1.85, 0.86, -0.6),
    new THREE.Vector3(2.85, 1.08, -1.1),
  ];
  const pipe = kit.conduit(path, 0.045, { material: kit.mats.data, segments: 90, radial: 6 });
  root.add(pipe);
  const pipeSamples = sampleCurve(Kit.curve(path), 90);

  const nodes = kit.instanced(kit.nodeGeo(0.12), kit.mats.accent, STAGES);
  root.add(nodes);

  const PACKETS = 26;
  const packets = kit.instanced(kit.chipGeo(0.075), kit.mats.emit, PACKETS, true, false);
  root.add(packets);
  const pkPhase = new Float32Array(PACKETS);
  const pkWarm = new Float32Array(PACKETS);
  for (let i = 0; i < PACKETS; i++) {
    pkPhase[i] = rand();
    pkWarm[i] = rand();
  }

  // Free-standing readout: the schedule and the throughput, climbing.
  const rig = new THREE.Group();
  rig.position.set(2.7, 0, 0.9);
  rig.rotation.y = -0.62;
  root.add(rig);
  const readout = kit.screen(1.6, 1.0, 11, 7);
  readout.position.y = 1.62;
  rig.add(readout);
  const readoutFrame = kit.frame(1.68, 1.08, 0.05);
  readoutFrame.position.set(0, 1.62, 0.012);
  rig.add(readoutFrame);
  const post = kit.bar(1.12, 0.07);
  post.position.set(0, 0.56, -0.02);
  rig.add(post);
  const rigBlot = kit.contact(1.3, 1.0, 0.8);
  rigBlot.position.set(2.7, 0.006, 0.9);
  root.add(rigBlot);

  // A bench and its lamp, so the pipeline has somewhere real to be read from.
  const bench = kit.desk(1.5, 0.7, 0.74);
  bench.position.set(-2.6, 0, 1.7);
  bench.rotation.y = 0.35;
  root.add(bench);
  const benchBlot = kit.contact(2.2, 1.3, 0.85);
  benchBlot.position.set(-2.6, 0.006, 1.7);
  root.add(benchBlot);
  deskLamp(kit, shell, root, -2.95, 0.74, 1.6, 1.1, 3.4);

  const BARS = 14;
  const bars = kit.instanced(kit.slabGeo(0.012), kit.mats.emit, BARS, true, false);
  bars.position.set(0, 1.62, 0.02);
  rig.add(bars);
  const barTop = new Float32Array(BARS);
  for (let i = 0; i < BARS; i++) barTop[i] = 0.16 + (i / BARS) * 0.52 + rand() * 0.14;

  return {
    scene,
    view: { pos: [2.5, 1.85, 5.4], look: [0.85, 1.3, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = -0.07 + p * 0.14 + Math.sin(t * 0.06) * 0.025;

      const built = smoothstep(0.05, 0.62, p);
      grow(pipe, built);
      kit.mats.data.emissiveIntensity = 0.9 + 1.2 * built;

      for (let i = 0; i < STAGES; i++) {
        const a = easeOut(smoothstep(0.08 + i * 0.085, 0.22 + i * 0.085, p));
        const pop = a * (1 + 0.14 * Math.sin(t * 2.0 + i * 1.3));
        placeR(nodes, i, path[i].x, path[i].y, path[i].z, 0, t * 0.3 + i, 0.4, pop, pop, pop);
      }
      nodes.instanceMatrix.needsUpdate = true;
      kit.mats.accent.emissiveIntensity = 1.4 + 2.0 * built;

      // Packets travel the built length of the pipe; the schedule speeds up.
      const speed = 0.07 + p * 0.3;
      for (let i = 0; i < PACKETS; i++) {
        const u = (pkPhase[i] + t * speed) % 1;
        readSample(pipeSamples, u * built, V3);
        const live = built * (0.55 + 0.45 * Math.sin(u * Math.PI));
        placeR(packets, i, V3.x, V3.y, V3.z, u * 5, u * 7, 0, live, live, live);
        CL.copy(DATA)
          .lerp(kit.accent, pkWarm[i] * 0.5)
          .multiplyScalar(1.6 + 1.4 * Math.sin(u * Math.PI));
        packets.setColorAt(i, CL);
      }
      packets.instanceMatrix.needsUpdate = true;
      if (packets.instanceColor) packets.instanceColor.needsUpdate = true;

      // Indicator strips: fill rack by rack, then blink on their own clocks.
      for (let r = 0; r < RACKS; r++) {
        for (let j = 0; j < SHELVES; j++) {
          const i = r * SHELVES + j;
          const on = smoothstep(i / STRIPS, i / STRIPS + 0.2, p * 1.25);
          const blink = 0.45 + 0.55 * Math.max(0, Math.sin(t * sRate[i] + sPhase[i]));
          place(
            strips,
            i,
            rackX[r] - 0.12,
            0.26 + j * SHELF_STEP,
            -2.75 + RACK_D / 2 + 0.03,
            0.42,
            0.035,
            1,
          );
          if (sWarn[i] > 0.93) CL.copy(ALERT);
          else CL.copy(DATA).lerp(GLOW, sWarn[i] * 0.6);
          CL.multiplyScalar(on * lerp(0.3, 2.2, blink));
          strips.setColorAt(i, CL);
        }
      }
      strips.instanceMatrix.needsUpdate = true;
      if (strips.instanceColor) strips.instanceColor.needsUpdate = true;

      // Throughput: bars climb left to right and the whole readout brightens.
      for (let i = 0; i < BARS; i++) {
        const a = easeOut(smoothstep((i / BARS) * 0.78, (i / BARS) * 0.78 + 0.2, p));
        const h = barTop[i] * a * (0.94 + 0.06 * Math.sin(t * 2.4 + i));
        place(bars, i, -0.7 + i * 0.105, -0.4 + h / 2, 0, 0.07, h, 1);
        CL.copy(DATA).lerp(kit.accent, i / BARS).multiplyScalar(lerp(0.3, 1.9, a));
        bars.setColorAt(i, CL);
      }
      bars.instanceMatrix.needsUpdate = true;
      if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
      kit.mats.screen.color.setRGB(0.03, 0.06, 0.05).lerp(CL2.setRGB(0.08, 0.16, 0.14), built);

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

/* ==========================================================================
   04 workshop - components fly in, three device frames assemble, and a
   wireframe resolves into a finished layout across all three screens.
   ========================================================================== */
type Device = { x: number; y: number; w: number; h: number };

function workshopStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.05);
  const rand = rng(4111);
  const shell = enclose(kit, root, -1);
  const dust = air(kit, root, rand);

  const BENCH_H = 0.76;
  const bench = kit.desk(3.4, 1.1, BENCH_H);
  bench.position.set(-0.2, 0, -0.5);
  root.add(bench);
  const benchBlot = kit.contact(4.2, 1.8, 0.95);
  benchBlot.position.set(-0.2, 0.006, -0.5);
  root.add(benchBlot);
  deskLamp(kit, shell, root, -1.75, BENCH_H, -0.18, 0.9, 1.2);
  deskLamp(kit, shell, root, 1.3, BENCH_H, -0.18, -0.9, 3.9);

  const DEVICES: Device[] = [
    { x: -0.32, y: 1.82, w: 1.72, h: 1.08 },
    { x: 1.0, y: 1.54, w: 0.74, h: 1.0 },
    { x: -1.58, y: 1.32, w: 0.42, h: 0.78 },
  ];
  const DEV_Z = -0.62;

  const frames = kit.instanced(kit.frameGeo(1, 1, 0.05), kit.mats.case, DEVICES.length);
  const panels = kit.instanced(
    kit.screenGeo(1, 1, 11, 8),
    kit.mats.screen,
    DEVICES.length,
    true,
    false,
  );
  const stands = kit.instanced(kit.barGeo(0.05), kit.mats.metal, DEVICES.length);
  root.add(frames);
  root.add(panels);
  root.add(stands);
  // The panels carry their level in `instanceColor`, so the shared screen
  // material stays neutral here.
  kit.mats.screen.color.setRGB(0.85, 0.88, 1);

  // Components: the parts that have to arrive before anything can be framed.
  const PARTS = 18;
  const parts = kit.instanced(kit.chipGeo(0.11), kit.mats.tint, PARTS, true);
  root.add(parts);
  const sx = new Float32Array(PARTS);
  const sy = new Float32Array(PARTS);
  const sz = new Float32Array(PARTS);
  const tx = new Float32Array(PARTS);
  const ty = new Float32Array(PARTS);
  const tz = new Float32Array(PARTS);
  const pph = new Float32Array(PARTS);
  for (let i = 0; i < PARTS; i++) {
    const ang = rand() * TAU;
    const r = 2.4 + rand() * 1.6;
    sx[i] = Math.cos(ang) * r;
    sy[i] = 1.4 + rand() * 1.5;
    sz[i] = 0.4 + Math.sin(ang) * r * 0.5;
    const d = DEVICES[i % DEVICES.length];
    tx[i] = d.x + (rand() * 2 - 1) * d.w * 0.4;
    ty[i] = d.y + (rand() * 2 - 1) * d.h * 0.4;
    tz[i] = DEV_Z + 0.06;
    pph[i] = rand() * TAU;
  }

  // Wireframe blocks: eight per device in device-normalised coordinates, plus
  // one scan bar per device at the end of the buffer.
  const PER = 8;
  const LAYOUT: number[][] = [
    [0, 0.42, 0.92, 0.1],
    [-0.3, 0.26, 0.3, 0.06],
    [0.28, 0.26, 0.34, 0.06],
    [0, 0.02, 0.92, 0.26],
    [-0.26, -0.26, 0.38, 0.14],
    [0.26, -0.26, 0.38, 0.14],
    [0, -0.42, 0.6, 0.07],
    [0.34, -0.42, 0.22, 0.07],
  ];
  const WIRES = DEVICES.length * PER;
  const wires = kit.instanced(
    kit.slabGeo(0.012),
    kit.mats.emit,
    WIRES + DEVICES.length,
    true,
    false,
  );
  root.add(wires);
  const jx = new Float32Array(WIRES);
  const jy = new Float32Array(WIRES);
  for (let i = 0; i < WIRES; i++) {
    jx[i] = (rand() * 2 - 1) * 0.5;
    jy[i] = (rand() * 2 - 1) * 0.5;
  }

  return {
    scene,
    view: { pos: [-2.7, 1.9, 5.0], look: [-0.9, 1.4, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = 0.07 - p * 0.14 + Math.sin(t * 0.07) * 0.03;

      // Components converge on the frames they belong to, then are consumed.
      for (let i = 0; i < PARTS; i++) {
        const a = easeOut(smoothstep(0.02 + i * 0.014, 0.3 + i * 0.014, p));
        const drift = (1 - a) * Math.sin(t * 1.1 + pph[i]) * 0.1;
        const x = lerp(sx[i], tx[i], a);
        const y = lerp(sy[i], ty[i], a) + drift;
        const z = lerp(sz[i], tz[i], a);
        const spin = (1 - a) * (t * 0.6 + pph[i]);
        const s = (0.5 + 0.5 * a) * (1 - 0.85 * smoothstep(0.34, 0.46, p));
        placeR(parts, i, x, y, z, spin, spin * 1.3, 0, s, s, s);
        CL.copy(OFF).lerp(kit.accent, 0.2 + 0.5 * a);
        parts.setColorAt(i, CL);
      }
      parts.instanceMatrix.needsUpdate = true;
      if (parts.instanceColor) parts.instanceColor.needsUpdate = true;

      const lit = smoothstep(0.42, 0.64, p);
      const done = smoothstep(0.84, 1, p);

      for (let i = 0; i < DEVICES.length; i++) {
        const d = DEVICES[i];
        const a = easeOut(smoothstep(0.12 + i * 0.09, 0.46 + i * 0.09, p));
        const s = lerp(0.14, 1, a);
        place(frames, i, d.x, d.y, DEV_Z, d.w * s, d.h * s, 1);
        place(panels, i, d.x, d.y, DEV_Z + 0.01, d.w * s * 0.96, d.h * s * 0.96, 1);
        CL.copy(OFF).lerp(CREAM, 0.08 + 0.16 * lit).multiplyScalar(0.3 + 0.5 * lit);
        panels.setColorAt(i, CL);
        const standH = d.y - d.h / 2 - BENCH_H;
        place(stands, i, d.x, BENCH_H + (standH * a) / 2, DEV_Z - 0.04, 1, standH * a, 1);
      }
      frames.instanceMatrix.needsUpdate = true;
      panels.instanceMatrix.needsUpdate = true;
      stands.instanceMatrix.needsUpdate = true;
      if (panels.instanceColor) panels.instanceColor.needsUpdate = true;

      // The wireframe: jittered and faint, then exact and finished.
      for (let i = 0; i < WIRES; i++) {
        const di = Math.floor(i / PER);
        const d = DEVICES[di];
        const l = LAYOUT[i % PER];
        const a = easeOut(
          smoothstep(0.46 + (i % PER) * 0.014 + di * 0.03, 0.78 + (i % PER) * 0.014 + di * 0.03, p),
        );
        const bx = d.x + l[0] * d.w + jx[i] * d.w * (1 - a);
        const by = d.y + l[1] * d.h + jy[i] * d.h * (1 - a);
        place(
          wires,
          i,
          bx,
          by,
          DEV_Z + 0.02,
          l[2] * d.w * lerp(0.34, 1, a),
          l[3] * d.h * lerp(0.5, 1, a),
          1,
        );
        CL.copy(DATA).lerp(kit.accent, done).multiplyScalar(lerp(0.5, 2.2, a) * (0.7 + 0.5 * done));
        wires.setColorAt(i, CL);
      }
      // One scan bar per screen, travelling down: the sign of a live preview.
      for (let i = 0; i < DEVICES.length; i++) {
        const d = DEVICES[i];
        const k = WIRES + i;
        const u = (t * 0.28 + i / DEVICES.length) % 1;
        place(wires, k, d.x, d.y + d.h * (0.48 - u * 0.96), DEV_Z + 0.03, d.w * 0.94, 0.014, 1);
        CL.copy(CREAM).multiplyScalar(1.1 * lit * Math.sin(u * Math.PI));
        wires.setColorAt(k, CL);
      }
      wires.instanceMatrix.needsUpdate = true;
      if (wires.instanceColor) wires.instanceColor.needsUpdate = true;

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

/* ==========================================================================
   05 opswall - a grid of status tiles with live sparklines. One tile goes
   amber in the middle of the journey, and is then resolved back to normal.
   ========================================================================== */
function opswallStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.054);
  const rand = rng(5231);
  const shell = enclose(kit, root, 1);
  const dust = air(kit, root, rand);

  const WALL_W = 4.7;
  const WALL_H = 2.4;
  const WALL_Y = 1.95;
  const WALL_Z = -3.64;
  const wall = kit.screen(WALL_W, WALL_H, 24, 12, true);
  wall.position.set(0, WALL_Y, WALL_Z);
  root.add(wall);
  const wallFrame = kit.frame(WALL_W + 0.12, WALL_H + 0.12, 0.06);
  wallFrame.position.set(0, WALL_Y, WALL_Z + 0.014);
  root.add(wallFrame);

  const COLS = 6;
  const ROWS = 4;
  const TILES = COLS * ROWS;
  const TW = 0.66;
  const TH = 0.42;
  const tiles = kit.instanced(kit.slabGeo(0.014), kit.mats.emit, TILES, true, false);
  root.add(tiles);
  const tx = new Float32Array(TILES);
  const ty = new Float32Array(TILES);
  const tph = new Float32Array(TILES);
  const tRate = new Float32Array(TILES);
  for (let i = 0; i < TILES; i++) {
    tx[i] = -(COLS - 1) * 0.37 + (i % COLS) * 0.74;
    ty[i] = WALL_Y + (ROWS - 1) * 0.25 - Math.floor(i / COLS) * 0.5;
    tph[i] = rand() * TAU;
    tRate[i] = 0.6 + rand() * 2.8;
  }
  // The tile that will need attention. Picked by the seed, so it is always the
  // same one, and kept off the edges of the grid where it reads clearly.
  const WATCH = COLS + 1 + Math.floor(rand() * (COLS - 2));

  // Every sparkline in one buffer: 24 tiles of ten segments, one draw call.
  const PTS = 11;
  const spark = kit.strokes(TILES * (PTS - 1), kit.mats.trace);
  spark.lines.position.z = WALL_Z + 0.03;
  root.add(spark.lines);

  const UPTIME = 20;
  const uptime = kit.instanced(kit.slabGeo(0.014), kit.mats.emit, UPTIME, true, false);
  root.add(uptime);

  const caret = new THREE.Mesh(kit.nodeGeo(0.1), kit.mats.alert);
  root.add(caret);

  const ops = kit.desk(2.5, 0.92, 0.74);
  ops.position.set(0.35, 0, 1.7);
  root.add(ops);
  const opsBlot = kit.contact(3.2, 1.6, 0.95);
  opsBlot.position.set(0.35, 0.006, 1.7);
  root.add(opsBlot);
  deskLamp(kit, shell, root, -0.62, 0.74, 1.5, 0.7, 2.8);
  const chairs = kit.instanced(kit.seatGeo(0.92), kit.mats.deck, 2);
  root.add(chairs);
  for (let i = 0; i < 2; i++) placeR(chairs, i, -0.35 + i * 1.4, 0, 2.45, 0, Math.PI, 0, 1, 1, 1);
  chairs.instanceMatrix.needsUpdate = true;

  return {
    scene,
    view: { pos: [2.5, 1.95, 5.5], look: [0.85, 1.55, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = -0.05 + p * 0.1 + Math.sin(t * 0.055) * 0.022;

      // One incident: it rises, it is held, it is cleared, and the tile is then
      // confirmed back to normal.
      const amber = clamp01(smoothstep(0.36, 0.48, p) - smoothstep(0.66, 0.8, p));
      const clear = clamp01(smoothstep(0.74, 0.88, p) - smoothstep(0.93, 1, p));

      for (let i = 0; i < TILES; i++) {
        const on = easeOut(smoothstep(i * 0.012, i * 0.012 + 0.14, p * 1.25));
        const idle = 0.62 + 0.14 * Math.sin(t * 0.8 + tph[i]);
        CL.copy(OFF).lerp(CL2.copy(DATA).lerp(GLOW, (i % 3) * 0.3), on * idle);
        if (i === WATCH) {
          CL.lerp(ALERT, amber * (0.7 + 0.3 * Math.sin(t * 5.5)));
          CL.lerp(DATA, clear * 0.8);
        }
        CL.multiplyScalar(lerp(0.3, 1.6, on));
        tiles.setColorAt(i, CL);
        const nudge = i === WATCH ? 1 + 0.05 * amber * Math.sin(t * 6.2) : 1;
        place(tiles, i, tx[i], ty[i], WALL_Z + 0.02, TW * on * nudge, TH * on * nudge, 1);
      }
      tiles.instanceMatrix.needsUpdate = true;
      if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;

      // Sparklines scroll continuously; the watched one spikes while amber.
      const arr = spark.array;
      for (let i = 0; i < TILES; i++) {
        const on = easeOut(smoothstep(i * 0.012, i * 0.012 + 0.14, p * 1.25));
        const amp = (i === WATCH ? 1 + 3.4 * amber : 1) * 0.05 * on;
        const x0 = tx[i] - TW * 0.4;
        const span = TW * 0.8;
        const base = ty[i] - TH * 0.18;
        for (let j = 0; j < PTS - 1; j++) {
          const o = (i * (PTS - 1) + j) * 6;
          for (let e = 0; e < 2; e++) {
            const u = (j + e) / (PTS - 1);
            const ph = tph[i] + u * 5.2 + t * tRate[i] * 0.42;
            const v = Math.sin(ph) * 0.6 + Math.sin(ph * 2.3 + tph[i]) * 0.4;
            arr[o + e * 3] = x0 + u * span;
            arr[o + e * 3 + 1] = base + v * amp;
            arr[o + e * 3 + 2] = 0;
          }
        }
      }
      spark.attr.needsUpdate = true;
      kit.mats.trace.color.copy(DATA).lerp(ALERT, amber * 0.8);
      kit.mats.trace.opacity = 0.5 + 0.4 * smoothstep(0, 0.3, p);

      // Uptime strip along the bottom of the wall.
      const litCount = p * UPTIME;
      for (let i = 0; i < UPTIME; i++) {
        const a = clamp01(litCount - i);
        place(
          uptime,
          i,
          -2.2 + i * 0.232,
          WALL_Y - WALL_H / 2 + 0.16,
          WALL_Z + 0.02,
          0.17,
          0.05 + 0.04 * a,
          1,
        );
        const hit = i / UPTIME > 0.38 && i / UPTIME < 0.68;
        CL.copy(OFF)
          .lerp(hit ? CL2.copy(DATA).lerp(ALERT, amber) : DATA, a)
          .multiplyScalar(lerp(0.3, 1.5, a));
        uptime.setColorAt(i, CL);
      }
      uptime.instanceMatrix.needsUpdate = true;
      if (uptime.instanceColor) uptime.instanceColor.needsUpdate = true;

      const mark = Math.max(amber, clear * 0.3);
      caret.position.set(tx[WATCH], ty[WATCH] + TH * 0.78 + Math.sin(t * 3.1) * 0.03, WALL_Z + 0.1);
      caret.scale.setScalar(Math.max(1e-4, mark));
      caret.rotation.y = t * 1.2;
      kit.mats.alert.emissiveIntensity = 1.4 + 1.4 * Math.max(0, Math.sin(t * 4.4)) * amber;
      kit.mats.screenDim.color
        .setRGB(0.02, 0.05, 0.04)
        .lerp(CL2.setRGB(0.06, 0.12, 0.11), smoothstep(0, 0.25, p));

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

/* ==========================================================================
   06 growthboard - volume pours through a narrowing funnel beside a board of
   test cards, and a cumulative line climbs as the winners are found.
   ========================================================================== */
function growthboardStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.048);
  const rand = rng(6619);
  const shell = enclose(kit, root, -1);

  const STAGES = 4;
  const RAD = [1.08, 0.84, 0.6, 0.38, 0.19];
  const SEG_H = 0.46;
  const funnel = new THREE.Group();
  funnel.position.set(-1.45, 2.42, -0.9);
  root.add(funnel);

  const cone = new THREE.Mesh(kit.own(buildFunnel(STAGES, RAD, SEG_H)), kit.mats.holo);
  funnel.add(cone);

  const rings = kit.instanced(kit.ringGeo(1, 0.016), kit.mats.accent, STAGES + 1, false);
  funnel.add(rings);

  // Volume: a Points cloud is the cheapest way to move four hundred things.
  const FLOW = 380;
  const flow = kit.motes(FLOW, kit.mats.spark);
  funnel.add(flow.points);
  const fAng = new Float32Array(FLOW);
  const fRad = new Float32Array(FLOW);
  const fPh = new Float32Array(FLOW);
  for (let i = 0; i < FLOW; i++) {
    fAng[i] = rand() * TAU;
    fRad[i] = Math.sqrt(rand());
    fPh[i] = rand();
  }

  // Test board on the back wall, with the cumulative chart beneath it.
  const BOARD_X = 1.5;
  const BOARD_Y = 1.94;
  const BOARD_Z = -3.62;
  const board = kit.screen(2.2, 1.42, 13, 9, true);
  board.position.set(BOARD_X, BOARD_Y, BOARD_Z);
  root.add(board);

  const CHART_X0 = 0.5;
  const CHART_W = 2.1;
  const CHART_Y0 = 0.42;
  const CHART_H = 0.66;
  const trim = new THREE.Mesh(
    kit.own(buildBoardTrim(2.3, 1.52, BOARD_X, BOARD_Y, CHART_X0, CHART_Y0, CHART_W, CHART_H)),
    kit.mats.metal,
  );
  trim.position.z = BOARD_Z + 0.014;
  root.add(trim);

  const CARDS = 12;
  const cards = kit.instanced(kit.slabGeo(0.016), kit.mats.emit, CARDS, true, false);
  const verdicts = kit.instanced(kit.slabGeo(0.012), kit.mats.emit, CARDS, true, false);
  root.add(cards);
  root.add(verdicts);
  const won = new Float32Array(CARDS);
  for (let i = 0; i < CARDS; i++) won[i] = rand() < 0.34 ? 1 : 0;

  // Cumulative line: each winning test steepens it, so the shape is the argument.
  const NODES = 40;
  const line = kit.thread(NODES, kit.mats.trace);
  root.add(line.line);
  {
    let acc = 0;
    for (let i = 0; i < NODES; i++) {
      acc += 0.1 + (won[Math.floor((i / NODES) * CARDS)] ? 0.9 : 0.22) + rand() * 0.18;
      line.array[i * 3] = CHART_X0 + (i / (NODES - 1)) * CHART_W;
      line.array[i * 3 + 1] = acc;
      line.array[i * 3 + 2] = BOARD_Z + 0.035;
    }
    for (let i = 0; i < NODES; i++) {
      line.array[i * 3 + 1] = CHART_Y0 + (line.array[i * 3 + 1] / acc) * CHART_H;
    }
    line.attr.needsUpdate = true;
  }

  // A credenza under the board, and the lamp that lights the near corner.
  const credenza = kit.desk(2.2, 0.6, 0.72);
  credenza.position.set(BOARD_X, 0, -3.1);
  root.add(credenza);
  const credenzaBlot = kit.contact(3.0, 1.2, 0.9);
  credenzaBlot.position.set(BOARD_X, 0.006, -3.1);
  root.add(credenzaBlot);
  deskLamp(kit, shell, root, BOARD_X - 0.85, 0.72, -2.95, 1.0, 0.9);

  const dust = air(kit, root, rand, 60);

  return {
    scene,
    view: { pos: [-2.8, 2.05, 5.6], look: [-0.95, 1.5, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = 0.07 - p * 0.14 + Math.sin(t * 0.06) * 0.028;

      // The funnel builds stage by stage, then the volume rises.
      const open = easeOut(smoothstep(0.02, 0.34, p));
      cone.scale.set(1, Math.max(1e-4, open), 1);
      kit.mats.holo.opacity = 0.07 + 0.13 * open;
      for (let i = 0; i <= STAGES; i++) {
        const a = easeOut(smoothstep(i * 0.07, i * 0.07 + 0.2, p * 1.2));
        const r = RAD[i] * a;
        placeR(rings, i, 0, -i * SEG_H * open, 0, Math.PI / 2, t * 0.12 + i, 0, r, r, r);
      }
      rings.instanceMatrix.needsUpdate = true;
      kit.mats.accent.emissiveIntensity = 1.2 + 2.0 * open * (0.9 + 0.1 * Math.sin(t * 1.8));

      const rate = 0.1 + p * 0.3;
      const volume = smoothstep(0.1, 0.7, p);
      const arr = flow.array;
      const DROP = STAGES * SEG_H * open;
      for (let i = 0; i < FLOW; i++) {
        const o = i * 3;
        if (i / FLOW > 0.25 + volume * 0.75) {
          // Not yet in the funnel: parked far below, out of frame.
          arr[o] = 0;
          arr[o + 1] = -40;
          arr[o + 2] = 0;
          continue;
        }
        const u = (fPh[i] + t * rate) % 1;
        const r = radiusAt(RAD, u) * fRad[i] * 0.92;
        const ang = fAng[i] + t * 0.5 + u * 1.6;
        arr[o] = Math.cos(ang) * r;
        arr[o + 1] = -u * DROP;
        arr[o + 2] = Math.sin(ang) * r;
      }
      flow.attr.needsUpdate = true;
      kit.mats.spark.opacity = 0.35 + 0.5 * volume;

      // Test cards flip up and settle into a verdict.
      for (let i = 0; i < CARDS; i++) {
        const up = easeOut(smoothstep(0.3 + i * 0.026, 0.52 + i * 0.026, p));
        const called = smoothstep(0.5 + i * 0.022, 0.68 + i * 0.022, p);
        const cardX = BOARD_X - 0.78 + (i % 4) * 0.52;
        const cardY = BOARD_Y + 0.46 - Math.floor(i / 4) * 0.46;
        placeR(
          cards,
          i,
          cardX,
          cardY,
          BOARD_Z + 0.02,
          lerp(-1.25, 0, up),
          0,
          0,
          0.44 * up,
          0.3 * up,
          1,
        );
        if (won[i]) {
          CL.copy(kit.accent).multiplyScalar(
            lerp(0.6, HOT, called) * (0.88 + 0.12 * Math.sin(t * 2.6 + i)),
          );
        } else {
          CL.copy(OFF).lerp(ROSE, 0.3 * called).multiplyScalar(0.6 + 0.3 * called);
        }
        cards.setColorAt(i, CL.multiplyScalar(up));
        const vw = (won[i] ? 0.3 : 0.12) * called;
        place(verdicts, i, cardX - 0.15 + vw / 2, cardY - 0.19, BOARD_Z + 0.03, vw, 0.03, 1);
        CL.copy(won[i] ? kit.accent : ROSE).multiplyScalar(lerp(0.3, 1.8, called));
        verdicts.setColorAt(i, CL);
      }
      cards.instanceMatrix.needsUpdate = true;
      verdicts.instanceMatrix.needsUpdate = true;
      if (cards.instanceColor) cards.instanceColor.needsUpdate = true;
      if (verdicts.instanceColor) verdicts.instanceColor.needsUpdate = true;

      reveal(line.line, smoothstep(0.44, 1, p) * NODES);
      kit.mats.trace.color.copy(DATA).lerp(kit.accent, 0.4);
      kit.mats.trace.opacity = 0.55 + 0.35 * Math.max(0, Math.sin(t * 1.4));
      kit.mats.screenDim.color
        .setRGB(0.02, 0.05, 0.04)
        .lerp(CL2.setRGB(0.06, 0.12, 0.11), smoothstep(0.2, 0.55, p));

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

function buildFunnel(stages: number, rad: number[], h: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < stages; i++) {
    const g = new THREE.CylinderGeometry(rad[i], rad[i + 1], h, 22, 1, true);
    g.translate(0, -i * h - h / 2, 0);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

/** Funnel radius at 0..1 of the drop, for placing the volume inside the shell. */
function radiusAt(rad: number[], u: number): number {
  const n = rad.length - 1;
  const x = clamp01(u) * n;
  const i = Math.min(n - 1, Math.floor(x));
  return lerp(rad[i], rad[i + 1], x - i);
}

/** Board bezel and chart axes in one merged buffer, so the trim is one call. */
function buildBoardTrim(
  bw: number,
  bh: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  cw: number,
  ch: number,
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const t = 0.05;
  for (const s of [-1, 1]) {
    const rail = new THREE.BoxGeometry(bw + t, t, t);
    rail.translate(bx, by + (s * bh) / 2, 0);
    parts.push(rail);
    const stile = new THREE.BoxGeometry(t, bh, t);
    stile.translate(bx + (s * bw) / 2, by, 0);
    parts.push(stile);
  }
  const base = new THREE.BoxGeometry(cw, 0.02, 0.02);
  base.translate(cx + cw / 2, cy, 0);
  parts.push(base);
  const axis = new THREE.BoxGeometry(0.02, ch, 0.02);
  axis.translate(cx, cy + ch / 2, 0);
  parts.push(axis);
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

/* ==========================================================================
   07 ledger - two sets of columns stack up, the balance between them comes
   level, and the reporting panel fills row by row as the month closes.
   ========================================================================== */
function ledgerStation(accent: string): StationScene {
  const kit = new Kit(accent);
  const { scene, root } = kit.stage(0.052);
  const rand = rng(7703);
  const shell = enclose(kit, root, 1);
  const dust = air(kit, root, rand);

  const DESK_H = 0.76;
  const DESK_X = -1.15;
  const DESK_Z = 0.95;
  const desk = kit.desk(2.5, 1.0, DESK_H);
  desk.position.set(DESK_X, 0, DESK_Z);
  root.add(desk);
  const deskBlot = kit.contact(3.2, 1.7, 0.95);
  deskBlot.position.set(DESK_X, 0.006, DESK_Z);
  root.add(deskBlot);
  deskLamp(kit, shell, root, DESK_X + 0.92, DESK_H, DESK_Z - 0.14, -1.9, 2.6);

  // Six columns of stacked value, three to each side of the balance.
  const COLS = 6;
  const HIGH = 6;
  const BLOCKS = COLS * HIGH;
  const blocks = kit.instanced(
    kit.own(new THREE.BoxGeometry(0.3, 0.13, 0.3)),
    kit.mats.tint,
    BLOCKS,
    true,
  );
  root.add(blocks);
  const colX = new Float32Array(COLS);
  const colN = new Int32Array(COLS);
  for (let i = 0; i < COLS; i++) {
    colX[i] = i < 3 ? -2.5 + i * 0.44 : -0.62 + (i - 3) * 0.44;
    colN[i] = 3 + Math.floor(rand() * 4);
  }
  const plinths = kit.instanced(kit.own(new THREE.BoxGeometry(1.5, 0.1, 0.5)), kit.mats.deck, 2);
  root.add(plinths);
  for (let i = 0; i < 2; i++) place(plinths, i, i === 0 ? -2.06 : -0.18, 0.05, -1.5, 1, 1, 1);
  plinths.instanceMatrix.needsUpdate = true;
  for (const x of [-2.06, -0.18]) {
    const blot = kit.contact(2.1, 1.0, 0.85);
    blot.position.set(x, 0.006, -1.5);
    root.add(blot);
  }

  // The balance, on the desk in the foreground.
  const PIVOT_Y = 1.38;
  const ARM = 0.72;
  const balance = new THREE.Group();
  balance.position.set(DESK_X, PIVOT_Y, DESK_Z);
  root.add(balance);
  balance.add(new THREE.Mesh(kit.own(buildBeam(ARM)), kit.mats.metal));
  const pans = kit.instanced(
    kit.own(new THREE.CylinderGeometry(0.21, 0.17, 0.03, 14, 1)),
    kit.mats.deck,
    2,
  );
  root.add(pans);
  const pillar = kit.bar(PIVOT_Y - DESK_H, 0.08);
  pillar.position.set(DESK_X, DESK_H + (PIVOT_Y - DESK_H) / 2, DESK_Z);
  root.add(pillar);

  // Reporting panel on the back wall.
  const PANEL_X = 1.35;
  const PANEL_Y = 1.8;
  const PANEL_Z = -3.62;
  const panel = kit.screen(2.1, 1.42, 12, 10);
  panel.position.set(PANEL_X, PANEL_Y, PANEL_Z);
  root.add(panel);
  const panelFrame = kit.frame(2.2, 1.52, 0.055);
  panelFrame.position.set(PANEL_X, PANEL_Y, PANEL_Z + 0.014);
  root.add(panelFrame);

  const ROWS = 15;
  const rows = kit.instanced(kit.slabGeo(0.012), kit.mats.emit, ROWS + 1, true, false);
  root.add(rows);
  const rowW = new Float32Array(ROWS);
  for (let i = 0; i < ROWS; i++) rowW[i] = 0.5 + rand() * 1.3;

  return {
    scene,
    view: { pos: [2.6, 1.8, 5.3], look: [0.88, 1.35, 0] },
    update(local, t) {
      const p = clamp01(local);
      root.rotation.y = -0.06 + p * 0.12 + Math.sin(t * 0.06) * 0.025;

      // Columns stack in order, left group then right.
      let left = 0;
      let right = 0;
      for (let c = 0; c < COLS; c++) {
        for (let b = 0; b < HIGH; b++) {
          const i = c * HIGH + b;
          const exists = b < colN[c];
          const seq = i / BLOCKS;
          const a = exists ? easeOut(smoothstep(seq * 0.7, seq * 0.7 + 0.16, p)) : 0;
          const settle = (1 - a) * Math.sin(t * 2.4 + i) * 0.02;
          place(blocks, i, colX[c], 0.165 + b * 0.135 + settle, -1.5, a, a, a);
          CL.copy(OFF)
            .lerp(c < 3 ? CL2.copy(DATA) : CL2.copy(kit.accent), 0.3 + 0.5 * a)
            .multiplyScalar(0.5 + 0.5 * a);
          blocks.setColorAt(i, CL);
          if (exists) {
            if (c < 3) left += a;
            else right += a;
          }
        }
      }
      blocks.instanceMatrix.needsUpdate = true;
      if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;

      // The balance: strongly off while the two sides are uneven, level once
      // the month is counted, with a residual tremor that damps away.
      const settled = smoothstep(0.3, 0.84, p);
      const diff = (left - right) / Math.max(1, left + right);
      // A residual sway that never fully damps: a real beam is never still.
      const tilt =
        diff * 0.42 * (1 - settled) +
        Math.sin(t * 1.5) * 0.02 * (1 - settled) +
        Math.sin(t * 0.83) * 0.006;
      balance.rotation.z = tilt;
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        place(
          pans,
          i,
          DESK_X + s * ARM * Math.cos(tilt),
          PIVOT_Y + s * ARM * Math.sin(tilt) - 0.3,
          DESK_Z,
          1,
          1,
          1,
        );
      }
      pans.instanceMatrix.needsUpdate = true;

      // Reporting rows fill top to bottom, with a caret on the row being written.
      const filled = smoothstep(0.48, 0.94, p) * ROWS;
      for (let i = 0; i < ROWS; i++) {
        const a = clamp01(filled - i);
        place(
          rows,
          i,
          PANEL_X - 0.92 + (rowW[i] * a) / 2,
          PANEL_Y + 0.56 - i * 0.082,
          PANEL_Z + 0.02,
          rowW[i] * a,
          0.028,
          1,
        );
        CL.copy(CREAM).multiplyScalar(0.16 + 0.22 * a);
        rows.setColorAt(i, CL);
      }
      const cursor = Math.min(ROWS - 1, Math.floor(filled));
      const writing = filled > 0 && filled < ROWS ? 1 : 0;
      const blink = 0.4 + 0.6 * Math.max(0, Math.sin(t * 4.2));
      place(
        rows,
        ROWS,
        PANEL_X - 0.92 + rowW[cursor] * clamp01(filled - cursor) + 0.04,
        PANEL_Y + 0.56 - cursor * 0.082,
        PANEL_Z + 0.03,
        0.035,
        0.05,
        1,
      );
      CL.copy(kit.accent).multiplyScalar(HOT * writing * blink);
      rows.setColorAt(ROWS, CL);
      rows.instanceMatrix.needsUpdate = true;
      if (rows.instanceColor) rows.instanceColor.needsUpdate = true;

      kit.mats.screen.color
        .setRGB(0.03, 0.06, 0.05)
        .lerp(CL2.setRGB(0.09, 0.15, 0.13), smoothstep(0.4, 0.72, p));
      kit.mats.data.emissiveIntensity = 1.0 + 0.6 * settled;

      shell.update(t);
      dust.update(t);
    },
    dispose() {
      kit.dispose();
    },
  };
}

function buildBeam(arm: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  parts.push(new THREE.BoxGeometry(arm * 2, 0.045, 0.06));
  for (const s of [-1, 1]) {
    const hanger = new THREE.BoxGeometry(0.025, 0.28, 0.025);
    hanger.translate(s * arm, -0.15, 0);
    parts.push(hanger);
  }
  parts.push(new THREE.BoxGeometry(0.11, 0.11, 0.09));
  const merged = mergeGeometries(parts, false);
  parts.forEach((x) => x.dispose());
  return merged;
}

/* ========================================================================== */

export function buildStation(key: SceneKey, accent: string): StationScene {
  switch (key) {
    case 'training':
      return trainingStation(accent);
    case 'warroom':
      return warroomStation(accent);
    case 'engine':
      return engineStation(accent);
    case 'workshop':
      return workshopStation(accent);
    case 'opswall':
      return opswallStation(accent);
    case 'growthboard':
      return growthboardStation(accent);
    case 'ledger':
      return ledgerStation(accent);
  }
}
