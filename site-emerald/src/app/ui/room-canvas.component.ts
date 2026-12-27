import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import { STATIONS } from '../data/story';
import { finePointer, isMobile, reducedMotion } from '../core/media';
import { Stage } from '../world/stage';
import { StationScene, buildStation } from '../world/stations';

/**
 * The room canvas. One renderer, one camera rig, seven rooms.
 *
 * Purely decorative: it is `aria-hidden` and carries no copy, because the
 * readable version of this story lives in the DOM above it. It degrades in
 * three directions - reduced motion and small screens get one static frame per
 * station with no loop at all, and a missing WebGL context falls back to a CSS
 * lamp glow rather than throwing.
 *
 * The selector, inputs and class name are a contract with the sections that
 * host this component; the 3D content behind them is free to change.
 */

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const clamp = (x: number, lo: number, hi: number) => (x < lo ? lo : x > hi ? hi : x);

/** How far a drag can swing the camera, in radians. */
const YAW_LIMIT = 0.4;
const PITCH_LIMIT = 0.17;
/** Pointer parallax, in world units. */
const PARALLAX = 0.22;
/** Where a still frame lands: far enough in that nothing reads as unbuilt. */
const STILL_LOCAL = 0.62;
/** Half of the dip-to-night between stations, in ms. Matches the CSS below. */
const FADE_MS = 240;
/** Controls the drag can start from are the other agent's; never steal them. */
const NO_DRAG = 'a,button,input,textarea,select,label,summary,[role="button"],[data-no-drag]';

const AXIS_Y = new THREE.Vector3(0, 1, 0);

@Component({
  selector: 'app-room-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (failed()) {
      <div aria-hidden="true" class="room-fallback" [style.background]="fallback()"></div>
    } @else {
      <canvas #cv aria-hidden="true" class="room-canvas"></canvas>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        position: relative;
        overflow: hidden;
        /* The host must carry a size of its own: the canvas is height:100% of
           it, and Stage measures parentElement, so a collapsed host renders a
           1x1 frame and the scene looks absent. */
        width: 100%;
        height: 100%;
      }
      .room-canvas,
      .room-fallback {
        display: block;
        width: 100%;
        height: 100%;
      }
      .room-canvas {
        /* Vertical gestures stay with the browser, so the page always scrolls;
           horizontal ones reach us as pointer events and steer the camera. */
        touch-action: pan-y;
        transition: opacity 240ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        .room-canvas {
          transition: none;
        }
      }
    `,
  ],
})
export class RoomCanvasComponent implements OnDestroy {
  /** 0-based index into STATIONS. */
  station = input.required<number>();
  /** Progress within the current station, 0..1. */
  local = input(0);
  paused = input(false);

  protected failed = signal(false);

  private index = computed(() => clamp(Math.round(this.station()), 0, STATIONS.length - 1));
  private accent = computed(() => STATIONS[this.index()].accent);

  /**
   * No-WebGL fallback: the room's accent reading as a lamp pool on an emerald
   * floor. Colours are the `styles.css` theme tokens, which the rendered scene
   * also matches, so the swap is barely visible.
   */
  protected fallback = computed(() => {
    const a = this.accent();
    return (
      `radial-gradient(38% 30% at 42% 46%, ${a}40, transparent 70%),` +
      `radial-gradient(64% 38% at 66% 26%, #f0b86026, transparent 74%),` +
      `linear-gradient(182deg, #0c1f19 0%, #06110e 58%),` +
      `#06110e`
    );
  });

  private cv = viewChild<ElementRef<HTMLCanvasElement>>('cv');
  private hostEl = inject(ElementRef).nativeElement as HTMLElement;
  private zone = inject(NgZone);

  private stage?: Stage;
  private sc?: StationScene;
  private booted = false;
  private still = false;
  /** Resolved once: a media query per pointermove would allocate all day. */
  private fine = false;
  private built = -1;
  private pending = -1;
  private fadeTimer = 0;

  private clock = new THREE.Clock();
  private t = 0;
  private raf = 0;
  private onScreen = true;
  private io?: IntersectionObserver;
  private ro?: ResizeObserver;

  /* Camera rig state. Targets are set by input, values spring toward them. */
  private yaw = 0;
  private pitch = 0;
  private yawTo = 0;
  private pitchTo = 0;
  private px = 0;
  private py = 0;
  private pxTo = 0;
  private pyTo = 0;
  /** Slow breathing dolly, 1 +/- a couple of per cent. */
  private dolly = 1;

  private offset = new THREE.Vector3();
  private look = new THREE.Vector3();
  private right = new THREE.Vector3();

  constructor() {
    effect(() => {
      const canvas = this.cv()?.nativeElement;
      if (!canvas) return;
      if (!this.boot(canvas)) return;
      // Only `station` is tracked here: `local` changes on every scroll frame
      // and must never retrigger a rebuild.
      this.swap(this.index());
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.fadeTimer);
    this.io?.disconnect();
    this.ro?.disconnect();
    this.detachPointer();
    this.sc?.dispose();
    this.stage?.dispose();
    this.sc = undefined;
    this.stage = undefined;
  }

  /** One-time setup. Returns false once WebGL has been ruled out. */
  private boot(canvas: HTMLCanvasElement): boolean {
    if (this.booted) return !!this.stage;
    this.booted = true;
    this.still = reducedMotion() || isMobile();
    this.fine = finePointer();

    try {
      this.stage = new Stage(canvas, this.still);
    } catch {
      this.failed.set(true);
      return false;
    }

    this.ro = new ResizeObserver(() => {
      this.stage?.resize();
      if (this.still) this.drawStill();
    });
    this.ro.observe(this.hostEl);

    if (this.still) return true;

    this.io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) this.onScreen = e.isIntersecting;
      },
      { rootMargin: '10%' },
    );
    this.io.observe(this.hostEl);

    this.attachPointer();
    this.zone.runOutsideAngular(() => {
      this.clock.start();
      this.raf = requestAnimationFrame(this.frame);
    });
    return true;
  }

  private swap(index: number) {
    if (!this.stage || index === this.built) return;

    // First station, a still frame, or no transition wanted: build in place.
    if (this.built < 0 || this.still) {
      this.build(index);
      if (this.still) this.drawStill();
      return;
    }

    // Dip to night, swap behind the dip, come back up. The page background is
    // the same night as the rendered sky, so the canvas can simply fade out.
    this.pending = index;
    const canvas = this.cv()?.nativeElement;
    if (canvas) canvas.style.opacity = '0';
    clearTimeout(this.fadeTimer);
    this.zone.runOutsideAngular(() => {
      this.fadeTimer = window.setTimeout(() => {
        if (!this.stage || this.pending < 0) return;
        this.build(this.pending);
        this.pending = -1;
        this.sc?.update(clamp01(this.local()), this.t);
        this.applyCamera();
        this.stage.render();
        const el = this.cv()?.nativeElement;
        if (el) el.style.opacity = '1';
      }, FADE_MS);
    });
  }

  private build(index: number) {
    const stage = this.stage;
    if (!stage) return;
    this.sc?.dispose();
    const next = buildStation(STATIONS[index].scene, STATIONS[index].accent);
    this.sc = next;
    this.built = index;
    stage.setScene(next.scene);
    stage.resize();
    // A fresh station starts square on; the drag offset does not carry over.
    this.yaw = this.pitch = this.yawTo = this.pitchTo = 0;
    this.applyCamera();
  }

  private drawStill() {
    const stage = this.stage;
    const sc = this.sc;
    if (!stage || !sc) return;
    sc.update(STILL_LOCAL, 0);
    this.applyCamera();
    stage.render();
  }

  private frame = () => {
    this.raf = requestAnimationFrame(this.frame);
    const stage = this.stage;
    const sc = this.sc;
    const dt = this.clock.getDelta();
    if (!stage || !sc || this.paused() || document.hidden || !this.onScreen) return;

    // Clamped so a long pause cannot jump every animation forward at once.
    this.t += Math.min(0.05, dt);

    const k = 0.14;
    // The idle orbit. Without it a room reads as a flat picture until the
    // visitor happens to discover that it can be dragged, so it is a little
    // wider than a drift and built from two detuned sines on each axis: the
    // frame never repeats the same sweep twice in a row, and the slow dolly
    // keeps the parallax between near and far furniture alive even at the
    // moment the orbit turns around.
    const idleYaw = Math.sin(this.t * 0.13) * 0.115 + Math.sin(this.t * 0.051 + 2.1) * 0.045;
    const idlePitch = Math.sin(this.t * 0.09 + 1.1) * 0.03;
    this.dolly = 1 + Math.sin(this.t * 0.07 + 0.6) * 0.022;
    this.yaw += (this.yawTo + idleYaw - this.yaw) * k;
    this.pitch += (this.pitchTo + idlePitch - this.pitch) * k;
    this.px += (this.pxTo - this.px) * 0.06;
    this.py += (this.pyTo - this.py) * 0.06;

    sc.update(clamp01(this.local()), this.t);
    this.applyCamera();
    stage.render();
  };

  private applyCamera() {
    const stage = this.stage;
    const sc = this.sc;
    if (!stage || !sc) return;
    const cam = stage.camera;
    const v = sc.view;
    this.look.set(v.look[0], v.look[1], v.look[2]);
    this.offset.set(v.pos[0] - v.look[0], v.pos[1] - v.look[1], v.pos[2] - v.look[2]);

    // Orbit the station rather than swinging the lens: the subject stays framed.
    this.offset.applyAxisAngle(AXIS_Y, this.yaw);
    this.right.crossVectors(AXIS_Y, this.offset).normalize();
    this.offset.applyAxisAngle(this.right, this.pitch);
    this.offset.multiplyScalar(this.dolly);

    cam.position.copy(this.look).add(this.offset);
    cam.position.x += this.px;
    cam.position.y += this.py;
    cam.lookAt(this.look);
  }

  /* --- pointer ----------------------------------------------------------- */

  /**
   * Listeners live on the window because the readable layer sits over this
   * canvas, so a drag would otherwise never reach it. Nothing here calls
   * `preventDefault`, and the canvas declares `touch-action: pan-y`, so the
   * page keeps scrolling exactly as it would without this component.
   */
  private attachPointer() {
    window.addEventListener('pointerdown', this.onDown, { passive: true });
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('pointerup', this.onUp, { passive: true });
    window.addEventListener('pointercancel', this.onUp, { passive: true });
  }

  private detachPointer() {
    window.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
  }

  private onDown = (e: PointerEvent) => {
    const target = e.target;
    if (target instanceof Element && target.closest(NO_DRAG)) return;
    this.dragId = e.pointerId;
    this.dragging = false;
    this.touchDrag = e.pointerType === 'touch';
    this.startX = this.lastX = e.clientX;
    this.startY = this.lastY = e.clientY;
  };

  private onMove = (e: PointerEvent) => {
    if (this.dragId === null || e.pointerId !== this.dragId) {
      if (this.fine) this.parallax(e);
      return;
    }

    if (!this.dragging) {
      const dx = Math.abs(e.clientX - this.startX);
      const dy = Math.abs(e.clientY - this.startY);
      if (this.touchDrag) {
        // Only a clearly horizontal swipe steers. Anything else is a scroll,
        // and we drop out of the gesture entirely.
        if (dy > 10 && dy >= dx) {
          this.dragId = null;
          return;
        }
        if (dx < 10 || dx < dy * 1.3) return;
      } else if (dx + dy < 3) {
        return;
      }
      this.dragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    }

    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    this.yawTo = clamp(this.yawTo - ((e.clientX - this.lastX) / w) * 2.4, -YAW_LIMIT, YAW_LIMIT);
    if (!this.touchDrag) {
      this.pitchTo = clamp(
        this.pitchTo + ((e.clientY - this.lastY) / h) * 1.2,
        -PITCH_LIMIT,
        PITCH_LIMIT,
      );
    }
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  private onUp = () => {
    this.dragId = null;
    if (!this.dragging) return;
    this.dragging = false;
    // Spring back: the station's own framing is the one that reads best.
    this.yawTo = 0;
    this.pitchTo = 0;
  };

  private parallax(e: PointerEvent) {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    this.pxTo = ((e.clientX / w) * 2 - 1) * PARALLAX;
    this.pyTo = -((e.clientY / h) * 2 - 1) * PARALLAX * 0.6;
  }

  private dragId: number | null = null;
  private dragging = false;
  private touchDrag = false;
  private lastX = 0;
  private lastY = 0;
  private startX = 0;
  private startY = 0;
}
