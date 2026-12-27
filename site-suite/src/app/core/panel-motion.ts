import { inView } from 'motion';
import { reducedMotion } from './media';

/**
 * Shared lifecycle for the illustrative panels.
 *
 * Every panel's template renders its SETTLED state. `observe` only arms the
 * pre-animation state when motion is allowed, and settles it when the panel
 * enters view. If the observer never fires, the panel is already correct and
 * fully legible - nothing depends on the animation to become readable.
 *
 * Every timer, interval and observer is released by `destroy`, and intervals
 * skip their work while the tab is hidden.
 */
export class PanelMotion {
  readonly enabled: boolean;

  private stopInView?: VoidFunction;
  private timers = new Set<number>();
  private intervals = new Set<number>();
  private resolved = false;

  constructor() {
    this.enabled = !reducedMotion() && typeof IntersectionObserver !== 'undefined';
  }

  observe(host: HTMLElement, arm: () => void, settle: () => void): void {
    if (!this.enabled) {
      settle();
      return;
    }

    const done = () => {
      if (this.resolved) return;
      this.resolved = true;
      this.stopInView?.();
      this.stopInView = undefined;
      settle();
    };

    arm();

    const rect = host.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      this.after(90, done);
      return;
    }

    try {
      this.stopInView = inView(host, done, { amount: 0.25 });
    } catch {
      done();
      return;
    }

    // Guard: reveal-and-settle anything the observer missed while on screen.
    const guard = () => {
      if (this.resolved) return;
      const r = host.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) done();
    };
    this.after(900, guard);
    this.after(2600, guard);
  }

  after(ms: number, fn: () => void): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  every(ms: number, fn: () => void): void {
    const id = window.setInterval(() => {
      if (!document.hidden) fn();
    }, ms);
    this.intervals.add(id);
  }

  destroy(): void {
    this.stopInView?.();
    this.stopInView = undefined;
    this.timers.forEach((t) => window.clearTimeout(t));
    this.intervals.forEach((t) => window.clearInterval(t));
    this.timers.clear();
    this.intervals.clear();
  }
}
