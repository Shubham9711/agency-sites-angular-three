import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  signal,
} from '@angular/core';
import { finePointer, reducedMotion } from '../core/media';

/**
 * Custom cursor plus magnetic buttons.
 *
 * Mounted only for a fine pointer with motion allowed. On touch, on a coarse
 * pointer, or with prefers-reduced-motion, nothing is created and the native
 * cursor is left completely alone (the CSS has a matching guard, so even a
 * stale `gate-cursor` class cannot hide the pointer).
 *
 * Magnetism is scoped: it only runs for the one [data-magnet] element the
 * pointer is currently over, so there is no per-frame DOM query.
 */
@Component({
  selector: 'app-cursor',
  standalone: true,
  template: `
    @if (live()) {
      <div class="cursor-layer" aria-hidden="true">
        <div class="cursor-ring" #ring [attr.data-state]="state()"></div>
        <div class="cursor-dot" #dot></div>
        <span class="cursor-label" #cue [attr.data-state]="labelState()">{{ label() }}</span>
      </div>
    }
  `,
})
export class CursorComponent implements AfterViewInit, OnDestroy {
  live = signal(false);
  state = signal<'idle' | 'active'>('idle');
  label = signal('');

  @ViewChild('ring') ring?: ElementRef<HTMLElement>;
  @ViewChild('dot') dot?: ElementRef<HTMLElement>;
  @ViewChild('cue') cue?: ElementRef<HTMLElement>;

  /** The label only shows when there is something to say. */
  labelState(): 'idle' | 'active' {
    return this.state() === 'active' && this.label() !== '' ? 'active' : 'idle';
  }

  private x = -200;
  private y = -200;
  private rx = -200;
  private ry = -200;
  private raf = 0;
  private bound = false;

  private magnet: HTMLElement | null = null;
  private magnetInner: HTMLElement | null = null;
  private magnetRect: DOMRect | null = null;

  ngAfterViewInit(): void {
    if (reducedMotion() || !finePointer()) return;
    this.live.set(true);
    // Wait a tick so the @if has rendered the refs.
    window.setTimeout(() => this.bind(), 0);
  }

  private bind(): void {
    if (this.bound || !this.ring?.nativeElement || !this.dot?.nativeElement) return;
    this.bound = true;

    document.documentElement.classList.add('gate-cursor');
    document.addEventListener('pointermove', this.onMove, { passive: true });
    document.addEventListener('pointerover', this.onOver, { passive: true });
    document.addEventListener('pointerout', this.onOut, { passive: true });
    document.addEventListener('pointerdown', this.onDown, { passive: true });
    document.addEventListener('pointerup', this.onUp, { passive: true });
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibility);

    this.raf = requestAnimationFrame(this.tick);
  }

  private readonly onMove = (e: PointerEvent): void => {
    this.x = e.clientX;
    this.y = e.clientY;

    if (this.magnetInner && this.magnetRect) {
      const r = this.magnetRect;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const px = Math.max(-16, Math.min(16, (e.clientX - cx) * 0.3));
      const py = Math.max(-10, Math.min(10, (e.clientY - cy) * 0.3));
      this.magnetInner.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    }
  };

  private readonly onOver = (e: PointerEvent): void => {
    const t = e.target as HTMLElement | null;
    if (!t || typeof t.closest !== 'function') return;

    const hit = t.closest<HTMLElement>('a[href], button, [role="button"], [data-cursor]');
    if (hit) {
      this.state.set('active');
      this.label.set(hit.dataset['cursor'] ?? '');
    }

    const mag = t.closest<HTMLElement>('[data-magnet]');
    if (mag && mag !== this.magnet) {
      this.releaseMagnet();
      this.magnet = mag;
      this.magnetInner = mag.querySelector<HTMLElement>('.magnet-inner');
      this.magnetRect = mag.getBoundingClientRect();
    }
  };

  private readonly onOut = (e: PointerEvent): void => {
    const to = e.relatedTarget as HTMLElement | null;
    const stillInteractive =
      to && typeof to.closest === 'function'
        ? to.closest('a[href], button, [role="button"], [data-cursor]')
        : null;
    if (!stillInteractive) {
      this.state.set('idle');
      this.label.set('');
    }
    if (this.magnet && (!to || !this.magnet.contains(to))) this.releaseMagnet();
  };

  private readonly onDown = (): void => {
    const r = this.ring?.nativeElement;
    if (r) r.style.setProperty('--press', '0.82');
  };

  private readonly onUp = (): void => {
    const r = this.ring?.nativeElement;
    if (r) r.style.setProperty('--press', '1');
  };

  private readonly onBlur = (): void => {
    this.state.set('idle');
    this.label.set('');
    this.releaseMagnet();
  };

  private readonly onVisibility = (): void => {
    if (document.hidden) {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (!this.raf && this.bound) {
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  private readonly tick = (): void => {
    this.raf = 0;
    const ring = this.ring?.nativeElement;
    const dot = this.dot?.nativeElement;
    if (!ring || !dot) return;

    this.rx += (this.x - this.rx) * 0.16;
    this.ry += (this.y - this.ry) * 0.16;

    const scale = this.state() === 'active' ? 1.5 : 1;
    const press = Number(ring.style.getPropertyValue('--press') || '1') || 1;
    ring.style.transform = `translate3d(${this.rx}px, ${this.ry}px, 0) scale(${scale * press})`;
    dot.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;

    const cue = this.cue?.nativeElement;
    if (cue) cue.style.transform = `translate3d(${this.rx}px, ${this.ry}px, 0) translateY(-50%)`;

    this.raf = requestAnimationFrame(this.tick);
  };

  private releaseMagnet(): void {
    if (this.magnetInner) this.magnetInner.style.transform = '';
    this.magnet = null;
    this.magnetInner = null;
    this.magnetRect = null;
  }

  ngOnDestroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (!this.bound) return;
    this.bound = false;
    document.documentElement.classList.remove('gate-cursor');
    document.removeEventListener('pointermove', this.onMove);
    document.removeEventListener('pointerover', this.onOver);
    document.removeEventListener('pointerout', this.onOut);
    document.removeEventListener('pointerdown', this.onDown);
    document.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.releaseMagnet();
  }
}
