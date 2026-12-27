import { Injectable } from '@angular/core';
import Lenis from 'lenis';
import { reducedMotion } from './media';

@Injectable({ providedIn: 'root' })
export class SmoothScrollService {
  private lenis?: Lenis;
  private raf = 0;

  start() {
    if (this.lenis || reducedMotion()) return;
    this.lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const loop = (t: number) => {
      this.lenis?.raf(t);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** Scroll to an element id (hash without #); falls back to native scrolling. */
  scrollToId(id: string) {
    const el = document.getElementById(id);
    if (!el) return false;
    if (this.lenis) this.lenis.scrollTo(el, { offset: -20 });
    else el.scrollIntoView({ behavior: 'auto' });
    return true;
  }

  scrollTop() {
    if (this.lenis) this.lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }
}
