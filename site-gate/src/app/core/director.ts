import { animate, inView, scroll, stagger } from 'motion';
import { prime, release, split } from './split-text';
import { coarsePointer, reducedMotion } from './media';

/**
 * Director owns every scroll subscription, observer and timer a page creates,
 * and hands back a single destroy().
 *
 * It also carries the two guards that this project has been burned by before:
 *
 *  1. ALREADY-ON-SCREEN. An element inside the first viewport never fires an
 *     IntersectionObserver "enter" callback in some browsers, because it was
 *     never outside. `enter()` measures the rect at registration and runs the
 *     animation immediately if the element is already visible.
 *
 *  2. STUCK-AT-ZERO. Anything hidden ahead of an entrance is tracked in a
 *     pending set. A cheap 220ms sweep fires any pending element whose box has
 *     reached the viewport, whatever the observer did. The sweep stops itself
 *     once the set empties, and it never force-reveals content that is still
 *     far below the fold, so the choreography survives.
 */

type Bezier = [number, number, number, number];
const EASE_OUT: Bezier = [0.16, 1, 0.3, 1];

export class Director {
  /** True when movement is allowed at all. */
  readonly motion = !reducedMotion();
  /** True when depth parallax is allowed (off for touch and coarse pointers). */
  readonly depth = this.motion && !coarsePointer();

  private stops: VoidFunction[] = [];
  private timers: number[] = [];
  private pending = new Set<HTMLElement>();
  private sweepId = 0;
  private dead = false;

  // -----------------------------------------------------------------------
  // Core scheduling
  // -----------------------------------------------------------------------

  /** Run `job` the first time `el` is in view, or at once if it already is. */
  enter(el: HTMLElement, job: () => void, amount = 0.2): void {
    if (this.dead) return;

    let fired = false;
    const fire = () => {
      if (fired || this.dead) return;
      fired = true;
      this.pending.delete(el);
      job();
    };

    if (this.isNear(el)) {
      fire();
      return;
    }

    this.pending.add(el);
    this.startSweep();

    try {
      this.stops.push(inView(el, () => void fire(), { amount }));
    } catch {
      fire();
    }
  }

  /** Subscribe to a scroll range. `cb` receives 0..1. */
  track(
    target: HTMLElement,
    cb: (p: number) => void,
    offset: Array<string | number> = ['start end', 'end start'],
  ): void {
    if (this.dead) return;
    try {
      this.stops.push(
        scroll((p: number) => cb(p), { target, offset: offset as never }),
      );
    } catch {
      cb(0);
    }
  }

  /** Subscribe to whole-document scroll progress, 0..1. */
  trackPage(cb: (p: number) => void): void {
    if (this.dead) return;
    try {
      this.stops.push(scroll((p: number) => cb(p)));
    } catch {
      cb(0);
    }
  }

  /** Register an arbitrary teardown function. */
  own(stop: VoidFunction): void {
    if (this.dead) {
      stop();
      return;
    }
    this.stops.push(stop);
  }

  after(ms: number, job: () => void): void {
    if (this.dead) return;
    this.timers.push(window.setTimeout(job, ms));
  }

  // -----------------------------------------------------------------------
  // Recipes
  // -----------------------------------------------------------------------

  /**
   * Character-level headline reveal. With motion off, the heading is split for
   * nothing and simply stays as authored - every word still present.
   */
  headline(el: HTMLElement | null | undefined, opts: { delay?: number; step?: number } = {}): void {
    if (!el) return;
    if (!this.motion) {
      split(el);
      release(el);
      return;
    }

    const { chars } = split(el);
    if (chars.length === 0) return;

    prime(chars);
    this.pending.add(el);
    this.startSweep();

    const step = opts.step ?? (chars.length > 90 ? 0.008 : 0.016);

    this.enter(
      el,
      () => {
        animate(
          chars,
          { opacity: [0, 1], transform: ['translate3d(0,0.42em,0)', 'translate3d(0,0,0)'] },
          {
            duration: 0.78,
            delay: stagger(step, { startDelay: opts.delay ?? 0 }),
            ease: EASE_OUT,
          },
        );
        // Clear the inline styles once the animation has landed so the text
        // is never left mid-transform if something later re-renders.
        this.after(1400 + chars.length * step * 1000, () => release(el));
      },
      0.12,
    );
  }

  /** Staggered entrance for a set of blocks. */
  rise(
    els: ArrayLike<HTMLElement>,
    opts: { y?: number; step?: number; duration?: number; amount?: number } = {},
  ): void {
    const list = Array.from(els);
    if (list.length === 0) return;

    if (!this.motion) return;

    const y = opts.y ?? 26;
    for (const el of list) {
      el.style.opacity = '0';
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      this.pending.add(el);
    }
    this.startSweep();

    const settle = (el: HTMLElement) => {
      el.style.opacity = '';
      el.style.transform = '';
    };

    // Each element gets its own observer so nothing depends on a single
    // trigger, while the index-based delay keeps the set reading as one
    // gesture rather than a ripple of unrelated fades.
    list.forEach((el, i) => {
      this.enter(
        el,
        () => {
          animate(
            el,
            { opacity: [0, 1], transform: [`translate3d(0,${y}px,0)`, 'translate3d(0,0,0)'] },
            {
              duration: opts.duration ?? 0.72,
              delay: Math.min(i, 8) * (opts.step ?? 0.075),
              ease: EASE_OUT,
            },
          );
          this.after(1600, () => settle(el));
        },
        opts.amount ?? 0.15,
      );
    });
  }

  /**
   * Vertical parallax across the element's own scroll range. Correct for
   * anything below the fold: the offset is zero as the element passes the
   * middle of the viewport.
   */
  parallax(el: HTMLElement | null | undefined, distance: number): void {
    if (!el || !this.depth) return;
    this.track(el, (p) => {
      el.style.transform = `translate3d(0, ${(p - 0.5) * distance * 2}px, 0)`;
    });
  }

  /**
   * Parallax measured from the top of the document instead. Used for hero
   * layers, where an element-relative range would already be part-way through
   * at first paint and the content would load visibly displaced.
   */
  drift(el: HTMLElement | null | undefined, factor: number): void {
    if (!el || !this.depth) return;
    try {
      this.stops.push(
        scroll((_p: number, info: { y: { current: number } }) => {
          el.style.transform = `translate3d(0, ${info.y.current * factor}px, 0)`;
        }),
      );
    } catch {
      /* the layer simply stays put */
    }
  }

  /** Count a number up once the element arrives. */
  count(el: HTMLElement | null | undefined, to: number, write: (n: number) => void): void {
    if (!el) return;
    if (!this.motion) {
      write(to);
      return;
    }
    write(0);
    this.enter(
      el,
      () => {
        animate(0, to, {
          duration: 1.5,
          ease: 'easeOut',
          onUpdate: (v: number) => write(Math.round(v)),
          onComplete: () => write(to),
        });
      },
      0.4,
    );
  }

  // -----------------------------------------------------------------------
  // Guard machinery
  // -----------------------------------------------------------------------

  private isNear(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    const h = window.innerHeight || 800;
    return r.top < h * 0.92 && r.bottom > 0;
  }

  private startSweep(): void {
    if (this.sweepId || this.dead) return;
    this.sweepId = window.setInterval(() => {
      if (this.pending.size === 0) {
        window.clearInterval(this.sweepId);
        this.sweepId = 0;
        return;
      }
      for (const el of Array.from(this.pending)) {
        if (!el.isConnected) {
          this.pending.delete(el);
          continue;
        }
        if (!this.isNear(el)) continue;
        this.pending.delete(el);
        // Whatever the observer did or did not do, this element is on screen
        // now and must not be invisible.
        if (el.querySelector('.sp-char')) {
          release(el);
        } else {
          el.style.opacity = '';
          el.style.transform = '';
        }
      }
    }, 220);
  }

  destroy(): void {
    this.dead = true;
    for (const stop of this.stops) {
      try {
        stop();
      } catch {
        /* ignore */
      }
    }
    this.stops = [];
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    if (this.sweepId) window.clearInterval(this.sweepId);
    this.sweepId = 0;
    this.pending.clear();
  }
}
