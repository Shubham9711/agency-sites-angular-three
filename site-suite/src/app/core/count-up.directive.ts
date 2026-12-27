import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnDestroy,
  inject,
  input,
} from '@angular/core';
import { animate, inView } from 'motion';
import { reducedMotion } from './media';

/**
 * Ticks a number up when it enters view.
 *
 * The template already contains the final, real value as text. This directive
 * only replaces it while animating and always lands back on the exact same
 * string, so a failed observer or a blocked animation leaves the true number
 * on screen rather than a zero.
 */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements AfterViewInit, OnDestroy {
  /** The real final value. */
  appCountUp = input.required<number>();
  prefix = input('');
  suffix = input('');
  decimals = input(0);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private stop?: VoidFunction;
  private controls?: { stop(): void };
  private ran = false;

  ngAfterViewInit(): void {
    if (reducedMotion() || typeof IntersectionObserver === 'undefined') return;
    try {
      this.stop = inView(this.host.nativeElement, () => this.run(), { amount: 0.8 });
    } catch {
      /* value already rendered; nothing to do */
    }
  }

  private run(): void {
    if (this.ran) return;
    this.ran = true;
    const target = this.appCountUp();
    const el = this.host.nativeElement;
    const render = (n: number) =>
      `${this.prefix()}${n.toFixed(this.decimals())}${this.suffix()}`;

    this.controls = animate(0, target, {
      duration: 1.1,
      ease: [0.22, 0.61, 0.36, 1],
      onUpdate: (v: number) => {
        el.textContent = render(v);
      },
      onComplete: () => {
        el.textContent = render(target);
      },
    });
  }

  ngOnDestroy(): void {
    this.stop?.();
    this.controls?.stop();
  }
}
