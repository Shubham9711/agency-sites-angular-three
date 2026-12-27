import { Injectable, OnDestroy } from '@angular/core';
import Lenis from 'lenis';
import { reducedMotion } from './media';

/**
 * Lenis wrapper. One instance for the app, torn down on destroy, and its rAF
 * loop suspended whenever the tab is hidden so nothing runs offscreen.
 */
@Injectable({ providedIn: 'root' })
export class SmoothScrollService implements OnDestroy {
  private lenis?: Lenis;
  private raf = 0;
  private onVisibility = () => this.syncToVisibility();

  start(): void {
    if (this.lenis || reducedMotion()) return;
    this.lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    document.documentElement.classList.toggle('is-hidden', document.hidden);
    if (!document.hidden) this.loop();
  }

  private loop(): void {
    if (this.raf) return;
    const tick = (t: number) => {
      this.lenis?.raf(t);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private pause(): void {
    if (!this.raf) return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private syncToVisibility(): void {
    const hidden = document.hidden;
    document.documentElement.classList.toggle('is-hidden', hidden);
    if (hidden) this.pause();
    else if (this.lenis) this.loop();
  }

  /** Scroll to an element id (hash without the #). */
  scrollToId(id: string, offset = -78): boolean {
    const el = document.getElementById(id);
    if (!el) return false;
    if (this.lenis) this.lenis.scrollTo(el, { offset });
    else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    return true;
  }

  /** Scroll to an absolute document offset. */
  scrollToY(y: number): void {
    if (this.lenis) this.lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  scrollTop(): void {
    if (this.lenis) this.lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }

  /** Lenis needs a resize notice when route content swaps. */
  refresh(): void {
    this.lenis?.resize();
  }

  destroy(): void {
    this.pause();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.lenis?.destroy();
    this.lenis = undefined;
  }

  ngOnDestroy(): void {
    this.destroy();
  }
}
