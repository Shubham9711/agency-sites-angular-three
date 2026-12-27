import { Injectable, OnDestroy } from '@angular/core';
import Lenis from 'lenis';
import { reducedMotion } from './media';

/**
 * Lenis wrapper. One instance for the app, started once the gate opens and
 * stopped on destroy. With prefers-reduced-motion it is never constructed at
 * all, and every method falls back to native scrolling.
 */
@Injectable({ providedIn: 'root' })
export class SmoothScrollService implements OnDestroy {
  private lenis?: Lenis;
  private raf = 0;
  private onVisibility?: () => void;

  get smooth(): boolean {
    return !!this.lenis;
  }

  start(): void {
    if (this.lenis || reducedMotion()) return;

    try {
      this.lenis = new Lenis({ duration: 1.1, smoothWheel: true, touchMultiplier: 1.4 });
    } catch {
      this.lenis = undefined;
      return;
    }

    const loop = (t: number) => {
      this.lenis?.raf(t);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);

    // Do not burn frames in a hidden tab.
    this.onVisibility = () => {
      if (document.hidden) {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = 0;
      } else if (!this.raf) {
        this.raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /** Freeze/unfreeze page scroll (used while the preloader is up). */
  lock(on: boolean): void {
    document.documentElement.style.overflow = on ? 'hidden' : '';
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) this.lenis?.stop();
    else this.lenis?.start();
  }

  /** Scroll to an element id, clearing the fixed header. */
  scrollToId(id: string, offset = -84): boolean {
    const el = document.getElementById(id);
    if (!el) return false;
    if (this.lenis) {
      this.lenis.scrollTo(el, { offset });
    } else {
      const y = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
    }
    return true;
  }

  scrollTop(): void {
    if (this.lenis) this.lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }

  ngOnDestroy(): void {
    this.stop();
  }

  stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.onVisibility) {
      document.removeEventListener('visibilitychange', this.onVisibility);
      this.onVisibility = undefined;
    }
    this.lenis?.destroy();
    this.lenis = undefined;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }
}
