/**
 * THE THRESHOLD - the signature canvas layer for this build.
 *
 * One idea, executed three ways across a single scroll progress value:
 *
 *   p 0.00 - 0.26   DRIFT     A field of pale points wanders in a slow lissajous
 *                             field. Reads as dust in a dark room.
 *   p 0.26 - 0.66   ASSEMBLE  Every point eases onto a target sampled from the
 *                             firm's own K mark - the stem, the angled path and
 *                             the node, rasterised offscreen and read back pixel
 *                             by pixel. The mark is not drawn; it condenses.
 *   p 0.66 - 1.00   OPEN      Targets split to two columns, left half outward
 *                             left, right half outward right. The mark opens
 *                             like a gate and clears the centre for the content
 *                             that follows.
 *
 * Deliberately 2D canvas, no WebGL, no shaders, no three.js. Roughly 1100
 * points at a 1.1px footprint, one rAF, one pre-rendered glow sprite, one
 * cached bloom gradient. It paints nothing a reader needs.
 *
 * Degradation, in order:
 *   - never imported at all when prefers-reduced-motion is set
 *   - returns null if getContext('2d') is unavailable, and the caller simply
 *     has an empty fixed div
 *   - throws nothing: every public method is a no-op after destroy()
 *   - the host is pointer-events:none and sits at z-index 0, under all content
 *   - the loop idles while the layer is faded out or the tab is hidden
 *   - point count scales with viewport area and is cut on small screens
 */

export interface FieldHandle {
  /** 0..1 progress through the hero + vision block. */
  setProgress(p: number): void;
  /** 0..1 master opacity. 0 parks the render loop. */
  setVisible(v: number): void;
  destroy(): void;
}

interface Point {
  // live position
  x: number;
  y: number;
  // drift anchor + phase
  bx: number;
  by: number;
  ph: number;
  sp: number;
  amp: number;
  // mark target (screen space)
  kx: number;
  ky: number;
  // gate target
  gx: number;
  gy: number;
  // look
  a: number;
  spark: boolean;
  signal: boolean;
}

const BONE = '231,228,223';
const SIGNAL = '255,90,31';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function smoothstep(a: number, b: number, v: number): number {
  if (b === a) return v < a ? 0 : 1;
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/**
 * Rasterise the abstract K mark and return normalised sample points (0..1).
 * Geometry is the wordmark's own 32-unit box: a vertical stem, an angled path
 * folding back to a node, and the node ring. No fruit, no leaf, no seed - the
 * mark is a branch point and nothing else.
 */
function sampleMark(size: number): Array<[number, number]> {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const c = off.getContext('2d');
  if (!c) return [];

  const k = size / 32;
  c.scale(k, k);
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  c.lineJoin = 'round';

  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(10, 7);
  c.lineTo(10, 25);
  c.stroke();

  c.beginPath();
  c.moveTo(23.5, 7);
  c.lineTo(14.5, 16);
  c.lineTo(23.5, 25);
  c.stroke();

  c.lineWidth = 2.1;
  c.beginPath();
  c.arc(14.5, 16, 3.2, 0, Math.PI * 2);
  c.stroke();

  let data: Uint8ClampedArray;
  try {
    data = c.getImageData(0, 0, size, size).data;
  } catch {
    return [];
  }

  const pts: Array<[number, number]> = [];
  // Step 2px: enough density for 1100 points without hoarding memory.
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      if (data[(y * size + x) * 4 + 3] > 110) {
        pts.push([x / size, y / size]);
      }
    }
  }

  // Shuffle so neighbouring particles do not land as a visible scanline.
  for (let i = pts.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = pts[i];
    pts[i] = pts[j];
    pts[j] = t;
  }
  return pts;
}

function glowSprite(): HTMLCanvasElement | null {
  const s = document.createElement('canvas');
  s.width = 24;
  s.height = 24;
  const c = s.getContext('2d');
  if (!c) return null;
  const g = c.createRadialGradient(12, 12, 0, 12, 12, 12);
  g.addColorStop(0, 'rgba(247,246,244,0.85)');
  g.addColorStop(0.35, 'rgba(247,246,244,0.22)');
  g.addColorStop(1, 'rgba(247,246,244,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 24, 24);
  return s;
}

export function startField(
  canvas: HTMLCanvasElement,
  opts: { pointer: boolean; small: boolean },
): FieldHandle | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const mark = sampleMark(opts.small ? 160 : 224);
  const sprite = glowSprite();

  let w = 1;
  let h = 1;
  let cx = 0.5;
  let cy = 0.5;
  let dpr = 1;
  let pts: Point[] = [];
  let bloom: CanvasGradient | null = null;

  let progress = 0;
  let visible = 0;
  let mx = -9999;
  let my = -9999;
  let raf = 0;
  let dead = false;
  let cleared = false;
  let t0 = 0;

  const build = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cx = w / 2;
    cy = h * 0.48;
    cleared = false;

    const area = w * h;
    const want = opts.small
      ? Math.round(Math.min(420, area / 2600))
      : Math.round(Math.min(1150, area / 1500));
    const count = Math.max(120, want);

    const markH = Math.min(h * 0.62, w * 0.46);
    const next: Point[] = [];

    for (let i = 0; i < count; i += 1) {
      const prev = pts[i];
      const m = mark.length > 0 ? mark[i % mark.length] : [0.5, 0.5];
      const kx = cx + (m[0] - 0.5) * markH;
      const ky = cy + (m[1] - 0.5) * markH;
      const side = kx < cx ? -1 : 1;

      next.push({
        x: prev ? prev.x : Math.random() * w,
        y: prev ? prev.y : Math.random() * h,
        bx: Math.random() * w,
        by: Math.random() * h,
        ph: Math.random() * Math.PI * 2,
        sp: 0.12 + Math.random() * 0.26,
        amp: 18 + Math.random() * 54,
        kx,
        ky,
        gx: cx + side * (w * 0.3 + Math.random() * w * 0.3),
        gy: cy + (Math.random() - 0.5) * h * 1.25,
        a: 0.1 + Math.random() * 0.34,
        spark: Math.random() < 0.07,
        signal: Math.random() < 0.015,
      });
    }
    pts = next;

    const r = Math.max(w, h) * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(247,246,244,0.085)');
    g.addColorStop(0.45, 'rgba(247,246,244,0.022)');
    g.addColorStop(1, 'rgba(247,246,244,0)');
    bloom = g;
  };

  const frame = (now: number) => {
    raf = 0;
    if (dead) return;

    if (!t0) t0 = now;
    const t = (now - t0) / 1000;

    if (visible > 0.012 && !document.hidden) {
      const assemble = smoothstep(0.26, 0.6, progress);
      const open = smoothstep(0.66, 0.96, progress);
      const hold = assemble * (1 - open);
      const ease = 0.05 + assemble * 0.075;

      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = visible;

      // Centre bloom: brightest while the mark is held.
      if (bloom) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = visible * (0.3 + hold * 0.7);
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, w, h);
      }

      // The threshold seam. One hairline, splitting open as the gate does.
      ctx.globalCompositeOperation = 'lighter';
      const seamW = w * (0.14 + 0.5 * smoothstep(0, 0.45, progress));
      const seamA = visible * (0.1 + hold * 0.32);
      const gap = open * w * 0.34;
      ctx.globalAlpha = seamA;
      ctx.fillStyle = `rgba(${BONE},1)`;
      ctx.fillRect(cx - gap - seamW / 2, cy, seamW / 2, 1);
      ctx.fillRect(cx + gap, cy, seamW / 2, 1);

      for (let i = 0; i < pts.length; i += 1) {
        const p = pts[i];

        // Drift target
        const dx0 = p.bx + Math.sin(t * p.sp + p.ph) * p.amp;
        const dy0 = p.by + Math.cos(t * p.sp * 0.78 + p.ph) * p.amp * 0.72;

        // Blend drift -> mark -> gate
        const ax = dx0 + (p.kx - dx0) * assemble;
        const ay = dy0 + (p.ky - dy0) * assemble;
        const tx = ax + (p.gx - ax) * open;
        const ty = ay + (p.gy - ay) * open;

        p.x += (tx - p.x) * ease;
        p.y += (ty - p.y) * ease;

        // Cursor repulsion, fine pointers only.
        if (opts.pointer) {
          const ox = p.x - mx;
          const oy = p.y - my;
          const d2 = ox * ox + oy * oy;
          if (d2 < 14400 && d2 > 0.5) {
            const d = Math.sqrt(d2);
            const push = (1 - d / 120) * 7;
            p.x += (ox / d) * push;
            p.y += (oy / d) * push;
          }
        }

        const alpha = p.a * (0.5 + hold * 1.15) * (1 - open * 0.45);
        if (alpha < 0.012) continue;

        ctx.globalAlpha = visible * Math.min(1, alpha);
        ctx.fillStyle = p.signal ? `rgba(${SIGNAL},1)` : `rgba(${BONE},1)`;
        ctx.fillRect(p.x, p.y, 1.2, 1.2);

        if (p.spark && sprite) {
          ctx.globalAlpha = visible * Math.min(1, alpha * 0.8);
          ctx.drawImage(sprite, p.x - 9, p.y - 9, 18, 18);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      cleared = false;
    } else if (!cleared) {
      // Faded out or tab hidden: wipe once, then idle instead of repainting.
      ctx.clearRect(0, 0, w, h);
      cleared = true;
    }

    raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    mx = e.clientX - rect.left;
    my = e.clientY - rect.top;
  };

  const onLeave = () => {
    mx = -9999;
    my = -9999;
  };

  const onVisibility = () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf && !dead) {
      t0 = 0;
      raf = requestAnimationFrame(frame);
    }
  };

  let ro: ResizeObserver | undefined;
  const onResize = () => build();

  build();

  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => build());
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', onResize);
  }

  if (opts.pointer) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
  }
  document.addEventListener('visibilitychange', onVisibility);

  raf = requestAnimationFrame(frame);

  return {
    setProgress(p: number) {
      if (!dead) progress = clamp01(p);
    },
    setVisible(v: number) {
      if (dead) return;
      visible = clamp01(v);
      canvas.style.opacity = visible > 0.012 ? '1' : '0';
    },
    destroy() {
      if (dead) return;
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      if (opts.pointer) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerleave', onLeave);
      }
      document.removeEventListener('visibilitychange', onVisibility);
      try {
        ctx.clearRect(0, 0, w, h);
      } catch {
        /* ignore */
      }
      pts = [];
      bloom = null;
    },
  };
}
