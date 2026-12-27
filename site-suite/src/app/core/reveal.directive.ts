import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnDestroy,
  inject,
  input,
} from '@angular/core';
import { inView } from 'motion';
import { reducedMotion } from './media';

/**
 * Scroll reveal that cannot strand content.
 *
 * Rules, in order:
 *  1. `prefers-reduced-motion` or no IntersectionObserver -> never arm. The
 *     element keeps the opacity it was authored with, which is 1.
 *  2. Already on screen (or above it) at init -> arm, then un-arm on the next
 *     tick so it animates in immediately. A timer, not a frame, so a hidden
 *     tab still resolves it.
 *  3. Below the fold -> arm and wait for `inView`. Two re-measure guards
 *     (0.6s, 2s) un-arm the element if the observer never fired while the
 *     element is in fact visible.
 *
 * The element is NEVER left at opacity 0 waiting for an observer.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  /** Stagger delay in milliseconds. */
  appReveal = input<number | string>('');

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private stop?: VoidFunction;
  private timers: number[] = [];
  private done = false;

  ngAfterViewInit(): void {
    const el = this.host.nativeElement;
    const supported = typeof IntersectionObserver !== 'undefined';

    if (reducedMotion() || !supported) return;

    const delay = Number(this.appReveal()) || 0;
    if (delay) el.style.transitionDelay = `${delay}ms`;

    el.classList.add('rv-armed');

    const rect = el.getBoundingClientRect();
    const onScreenNow = rect.top < window.innerHeight * 0.92;

    if (onScreenNow) {
      this.timers.push(window.setTimeout(() => this.show(), 40));
      return;
    }

    try {
      this.stop = inView(
        el,
        () => {
          this.show();
        },
        { amount: 0.12, margin: '0px 0px -6% 0px' },
      );
    } catch {
      this.show();
      return;
    }

    // Guards: if the observer silently failed, reveal anything that is in view.
    const guard = () => {
      if (this.done) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) this.show();
    };
    this.timers.push(window.setTimeout(guard, 600));
    this.timers.push(window.setTimeout(guard, 2000));
  }

  private show(): void {
    if (this.done) return;
    this.done = true;
    const el = this.host.nativeElement;
    el.classList.add('rv-in');
    el.classList.remove('rv-armed');
    this.stop?.();
    this.stop = undefined;
  }

  ngOnDestroy(): void {
    this.stop?.();
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
  }
}
