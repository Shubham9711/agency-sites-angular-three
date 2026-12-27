import { Directive, ElementRef, HostListener, OnDestroy, inject, input } from '@angular/core';
import { finePointer, reducedMotion } from '../core/media';

/** Element is pulled toward the pointer; springs back on leave. */
@Directive({ selector: '[appMagnetic]', standalone: true })
export class MagneticDirective implements OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  strength = input(0.35, { alias: 'appMagnetic', transform: (v: number | string) => Number(v) || 0.35 });
  private on = finePointer() && !reducedMotion();
  private x = 0; private y = 0; private tx = 0; private ty = 0; private raf = 0;

  private tick = () => {
    this.x += (this.tx - this.x) * 0.18;
    this.y += (this.ty - this.y) * 0.18;
    this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
    if (Math.abs(this.tx - this.x) > 0.05 || Math.abs(this.ty - this.y) > 0.05) this.raf = requestAnimationFrame(this.tick);
    else this.raf = 0;
  };
  private kick() { if (!this.raf) this.raf = requestAnimationFrame(this.tick); }

  @HostListener('pointermove', ['$event']) move(e: PointerEvent) {
    if (!this.on) return;
    const r = this.el.getBoundingClientRect();
    const s = Number(this.strength()) || 0.35;
    this.tx = (e.clientX - (r.left + r.width / 2)) * s;
    this.ty = (e.clientY - (r.top + r.height / 2)) * s;
    this.kick();
  }
  @HostListener('pointerleave') leave() { this.tx = this.ty = 0; this.kick(); }
  ngOnDestroy() { cancelAnimationFrame(this.raf); }
}
