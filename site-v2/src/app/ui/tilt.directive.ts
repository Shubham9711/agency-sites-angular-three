import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { finePointer, reducedMotion } from '../core/media';

/** 3D tilt + pointer-following glow. Sets --mx/--my for CSS glow layers. */
@Directive({
  selector: '[appTilt]',
  standalone: true,
  host: { style: 'transform-style: preserve-3d; transition: transform .2s ease-out; will-change: transform;' },
})
export class TiltDirective {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  max = input(9, { alias: 'appTilt', transform: (v: number | string) => Number(v) || 9 });
  private on = finePointer() && !reducedMotion();

  @HostListener('pointermove', ['$event']) move(e: PointerEvent) {
    if (!this.on) return;
    const r = this.el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const m = Number(this.max()) || 9;
    this.el.style.transform = `perspective(1100px) rotateX(${(0.5 - py) * 2 * m}deg) rotateY(${(px - 0.5) * 2 * m}deg)`;
    this.el.style.setProperty('--mx', `${px * 100}%`);
    this.el.style.setProperty('--my', `${py * 100}%`);
  }
  @HostListener('pointerleave') leave() {
    this.el.style.transform = '';
    this.el.style.setProperty('--mx', '50%');
    this.el.style.setProperty('--my', '50%');
  }
}
