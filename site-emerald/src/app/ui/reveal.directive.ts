import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';
import { animate, inView } from 'motion';
import { reducedMotion } from '../core/media';

/** Blur-and-rise reveal when the element scrolls into view. */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnInit, OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  delay = input(0, { alias: 'appReveal', transform: (v: number | string) => Number(v) || 0 });
  y = input(40, { alias: 'revealY', transform: (v: number | string) => Number(v) || 0 });
  private stop?: () => void;
  private guard = 0;

  ngOnInit() {
    if (reducedMotion()) return;
    this.el.style.opacity = '0';

    // Anything already on screen animates at once. Waiting for an intersection
    // callback that has already happened is how above-the-fold copy ends up
    // stuck at zero opacity for good.
    if (this.onScreen()) {
      requestAnimationFrame(() => this.run());
      return;
    }

    this.stop = inView(this.el, () => this.run(), { amount: 0.2 }) as () => void;
    // Last resort: never leave content hidden because an observer misfired.
    this.guard = window.setTimeout(() => {
      if (this.onScreen()) this.run();
    }, 2000);
  }

  private run() {
    this.clearGuard();
    animate(
      this.el,
      { opacity: [0, 1], transform: [`translateY(${this.y()}px)`, 'translateY(0px)'], filter: ['blur(10px)', 'blur(0px)'] },
      { duration: 0.9, delay: Number(this.delay()) || 0, ease: [0.16, 1, 0.3, 1] },
    );
  }

  private onScreen() {
    const r = this.el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0 && r.height > 0;
  }

  private clearGuard() {
    if (this.guard) {
      clearTimeout(this.guard);
      this.guard = 0;
    }
  }

  ngOnDestroy() {
    this.clearGuard();
    this.stop?.();
  }
}
