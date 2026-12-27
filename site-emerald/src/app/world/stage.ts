import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * The shared stage for the whole floor: one renderer, one camera, one post
 * chain. Stations are swapped into it, never given a renderer of their own.
 *
 * After Hours is a dark, warm scene, so bloom reads as lamp halation rather
 * than as neon - but it still has to be earned. See BLOOM below for why the
 * threshold is high, and see `toneMapPreimage` for the colour-management trap
 * that the v1 project worked around by skipping the composer entirely.
 */

/** Theme tokens, mirrored from `src/styles.css`. Keep the two in step. */
export const PALETTE = {
  night: '#06110e',
  night2: '#0c1f19',
  bark: '#16332a',
  cream: '#f2eadc',
  glow: '#c8a469',
  lantern: '#f0b860',
  water: '#3fae9a',
  blossom: '#d9735f',
  /** `--color-soil` in styles.css: the deepest surface tone. */
  deep: '#030b09',
} as const;

/** Slightly under unity: the practicals carry the exposure, not the renderer. */
export const EXPOSURE = 1.0;

/* Bloom: only genuine emitters clear the threshold - lamp cores, screen
   content, indicator strips, the one tile that needs attention. Walls, dark
   wood, brushed brass and the glass sit well under it, so the frame never
   turns into a warm haze behind the cream copy that floats over this canvas.

   The threshold is raised from the navy design's 0.52 to 0.62 because every
   accent in this palette is brighter than violet was: terracotta, the dimmest,
   has a linear luminance of 0.28 and brass 0.40, against violet's 0.18. With
   HOT at 2.8 (see stations.ts) every accent clears 0.62 when it is meant to
   emit, and nothing at or below 1.0 comes close. Strength is lowered and the
   radius widened so what does bloom reads as halation around a filament
   rather than as a glowing edge. */
const BLOOM_STRENGTH = 0.42;
const BLOOM_RADIUS = 0.72;
const BLOOM_THRESHOLD = 0.62;

/* --------------------------------------------------------------------------
   Tone-map pre-image.

   three r186 only applies tone mapping inside a material when the render
   target is the canvas (WebGLRenderer, `toneMapping = NoToneMapping` unless
   `_currentRenderTarget === null`). So the two paths differ:

     composer on  - the scene is drawn into a HalfFloat target with tone
                    mapping off, and `OutputPass` tone-maps the *whole* buffer
                    at the end, clear colour included.
     composer off - the clear colour goes straight to glClearColor already
                    sRGB-encoded and is never tone-mapped, while fog, being
                    part of the material output, is.

   ACES is not identity near black: a near-black navy shifts noticeably when
   run through it, which would seam against the page CSS background. Rather than
   guess a magic hex, invert the exact curve three ships and feed it the
   pre-image. The inversion is computed at runtime from PALETTE, so the clear
   colour tracks whatever the theme sets.
   -------------------------------------------------------------------------- */

/* three's ACESFilmicToneMapping matrices, transposed from the GLSL
   column-major constructors into Matrix3's row-major `set`. */
const ACES_IN = new THREE.Matrix3().set(
  0.59719, 0.35458, 0.04823,
  0.07600, 0.90834, 0.01566,
  0.02840, 0.13383, 0.83777,
);
const ACES_OUT = new THREE.Matrix3().set(
  1.60475, -0.53108, -0.07367,
  -0.10208, 1.10813, -0.00605,
  -0.00327, -0.07276, 1.07602,
);
const ACES_IN_INV = ACES_IN.clone().invert();
const ACES_OUT_INV = ACES_OUT.clone().invert();

/** Positive root of three's `RRTAndODTFit`, i.e. its inverse. */
function unfit(y: number): number {
  const a = 1 - 0.983729 * y;
  const b = 0.0245786 - 0.432951 * y;
  const c = -(0.000090537 + 0.238081 * y);
  const d = b * b - 4 * a * c;
  if (a === 0 || d <= 0) return 0;
  return (-b + Math.sqrt(d)) / (2 * a);
}

const PRE = new THREE.Vector3();

/**
 * The linear-sRGB colour that renders *as* `hex` once ACES and the sRGB
 * transfer function have been applied. Use it for anything that is tone-mapped
 * on its way to the screen - fog in both paths, the clear colour under the
 * composer.
 */
export function toneMapPreimage(hex: string, exposure: number = EXPOSURE): THREE.Color {
  // A Color built from a hex holds linear working values, which is exactly the
  // post-ACES value we need to invert from.
  const want = new THREE.Color(hex);
  PRE.set(want.r, want.g, want.b).applyMatrix3(ACES_OUT_INV);
  PRE.set(unfit(PRE.x), unfit(PRE.y), unfit(PRE.z))
    .applyMatrix3(ACES_IN_INV)
    .multiplyScalar(0.6 / exposure);
  return new THREE.Color().setRGB(
    Math.max(0, PRE.x),
    Math.max(0, PRE.y),
    Math.max(0, PRE.z),
    THREE.LinearSRGBColorSpace,
  );
}

/** Fog colour for every station: tone-mapped on both paths, so always the pre-image. */
export const FOG_COLOR = toneMapPreimage(PALETTE.night);

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(52, 1, 0.1, 160);
  readonly low: boolean;
  scene = new THREE.Scene();

  private composer?: EffectComposer;
  private renderPass?: RenderPass;
  private env: THREE.Texture;
  /** Clear colour: pre-image under the composer, raw hex without it. */
  private readonly sky: THREE.Color;

  constructor(
    readonly canvas: HTMLCanvasElement,
    low: boolean,
  ) {
    this.low = low;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !low,
      alpha: false,
      powerPreference: low ? 'default' : 'high-performance',
      stencil: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.6));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = EXPOSURE;
    this.renderer.shadowMap.enabled = !low;
    // Soft maps: every practical in this design casts, so the penumbra matters
    // more than the sample count.
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // A faint PBR fill so dark materials keep a shape instead of going to pure
    // black, and so brushed brass and lacquered wood have something to
    // reflect. Deliberately weak: the practical lamps do the lighting.
    const pm = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.env = pm.fromScene(room, 0.04).texture;
    room.dispose();
    pm.dispose();

    if (!low) {
      this.composer = new EffectComposer(this.renderer);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(this.renderPass);
      this.composer.addPass(
        new UnrealBloomPass(
          new THREE.Vector2(512, 512),
          BLOOM_STRENGTH,
          BLOOM_RADIUS,
          BLOOM_THRESHOLD,
        ),
      );
      this.composer.addPass(new OutputPass());
    }

    this.sky = this.composer ? FOG_COLOR.clone() : new THREE.Color(PALETTE.night);
    this.applyEnv(this.scene);
    this.resize();
  }

  /** Swap in a station's scene. The outgoing scene is the caller's to dispose. */
  setScene(scene: THREE.Scene) {
    this.scene = scene;
    this.applyEnv(scene);
    if (this.renderPass) this.renderPass.scene = scene;
  }

  resize() {
    const w = Math.max(1, this.canvas.clientWidth || this.canvas.parentElement?.clientWidth || 1);
    const h = Math.max(1, this.canvas.clientHeight || this.canvas.parentElement?.clientHeight || 1);
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Portrait needs a wider lens or the station falls out of frame.
    this.camera.fov = aspect < 0.78 ? 68 : aspect < 1.1 ? 58 : 52;
    this.camera.updateProjectionMatrix();
  }

  render() {
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    // Stations own their geometry and materials; this only frees stage-level
    // GPU state.
    this.composer?.dispose();
    this.env.dispose();
    this.renderer.dispose();
  }

  private applyEnv(scene: THREE.Scene) {
    scene.background = this.sky;
    scene.environment = this.env;
    scene.environmentIntensity = 0.18;
  }
}
