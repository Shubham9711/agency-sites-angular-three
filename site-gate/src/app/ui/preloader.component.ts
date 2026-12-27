import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { animate } from 'motion';
import { reducedMotion } from '../core/media';
import { trackReadiness, type Readiness } from '../core/assets';
import { SmoothScrollService } from '../core/smooth-scroll.service';

/**
 * The gate.
 *
 * The percentage is real: one unit for document.fonts.ready and one per
 * above-the-fold image, each resolving on success OR failure. Nothing here is
 * a timer pretending to be progress.
 *
 * It cannot strand the page:
 *   - a 3800ms hard ceiling inside trackReadiness resolves regardless
 *   - an independent 5200ms belt-and-braces timer calls open() directly
 *   - a visible SKIP button and the Escape key open it at once
 *   - scroll lock is released in open() AND in ngOnDestroy
 *   - with prefers-reduced-motion the component emits `opened` on the next
 *     tick and never renders a blade or animates anything
 */
@Component({
  selector: 'app-preloader',
  standalone: true,
  template: `
    @if (live()) {
      <div
        class="pre"
        role="progressbar"
        aria-label="Loading"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="shown()"
      >
        <div class="pre-blade pre-blade-top" #bladeTop></div>
        <div class="pre-blade pre-blade-bottom" #bladeBottom></div>
        <div class="pre-seam" #seam></div>

        <div class="relative z-10 flex w-full flex-col items-center gap-7 px-6" #core>
          <p class="machine text-center">NORTHWIND&nbsp;DS&nbsp;CONSULTING</p>

          <p
            class="display text-chalk text-[clamp(3.5rem,13vw,7rem)] tabular-nums leading-none"
            aria-hidden="true"
          >
            {{ shown() }}<span class="text-smoke text-[0.3em] align-super">%</span>
          </p>

          <div class="pre-bar">
            <span class="pre-bar-fill" #fill></span>
          </div>

          <div class="flex flex-col items-center gap-1.5 text-center">
            <p class="machine">{{ phase() }}</p>
          </div>

          <button type="button" class="btn mt-3" (click)="skip()">
            Skip <span aria-hidden="true">[ESC]</span>
          </button>
        </div>
      </div>
    }
  `,
})
export class PreloaderComponent implements AfterViewInit, OnDestroy {
  /** Fired exactly once, when the hero is clear to animate. */
  opened = output<void>();

  live = signal(true);
  shown = signal(0);
  phase = signal('INITIALISING');

  @ViewChild('bladeTop') bladeTop?: ElementRef<HTMLElement>;
  @ViewChild('bladeBottom') bladeBottom?: ElementRef<HTMLElement>;
  @ViewChild('seam') seam?: ElementRef<HTMLElement>;
  @ViewChild('core') core?: ElementRef<HTMLElement>;
  @ViewChild('fill') fill?: ElementRef<HTMLElement>;

  /** Short, honest list: the images the first screens actually paint. */
  warm = input<string[]>([]);

  private readonly scroller = inject(SmoothScrollService);
  private readiness?: Readiness;
  private target = 0;
  private eased = 0;
  private raf = 0;
  private hardTimer = 0;
  private finished = false;
  private emitted = false;
  private destroyed = false;

  ngAfterViewInit(): void {
    if (reducedMotion()) {
      this.live.set(false);
      window.setTimeout(() => this.emit(), 0);
      return;
    }

    this.scroller.lock(true);

    // Belt and braces: whatever happens below, the gate opens.
    this.hardTimer = window.setTimeout(() => this.open(), 5200);

    this.readiness = trackReadiness({
      images: this.warm(),
      timeoutMs: 3800,
      onProgress: (f) => {
        this.target = f;
        if (f >= 1) this.phase.set('GATE READY');
        else if (f > 0.4) this.phase.set('WARMING IMAGE CACHE');
        else this.phase.set('LOADING TYPEFACE SET');
      },
    });

    const tick = () => {
      this.raf = 0;
      if (this.destroyed) return;
      // Eases up toward the real value and is clamped so it can never
      // display more progress than has actually happened.
      this.eased = Math.min(this.target, this.eased + (this.target - this.eased) * 0.16 + 0.004);
      const pct = Math.min(100, Math.floor(this.eased * 100));
      this.shown.set(pct);
      const bar = this.fill?.nativeElement;
      if (bar) bar.style.transform = `scaleX(${this.eased})`;
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);

    this.readiness.done.then(() => {
      this.target = 1;
      // Let the counter land on 100 before the blades move.
      window.setTimeout(() => this.open(), 380);
    });
  }

  @HostListener('document:keydown.escape')
  skip(): void {
    this.readiness?.cancel();
    this.target = 1;
    this.eased = 1;
    this.shown.set(100);
    this.open();
  }

  private open(): void {
    if (this.finished || this.destroyed) return;
    this.finished = true;
    window.clearTimeout(this.hardTimer);

    this.shown.set(100);
    this.phase.set('GATE READY');
    this.scroller.lock(false);

    const core = this.core?.nativeElement;
    const top = this.bladeTop?.nativeElement;
    const bottom = this.bladeBottom?.nativeElement;
    const seam = this.seam?.nativeElement;

    // Removing the overlay and telling the pages to start are two separate
    // moments on purpose. If `opened` only fired once the blades had finished,
    // the hero would be on screen in its final state for a second, then blank
    // itself to prime, then animate in - a visible double take. Instead the
    // pages prime and start while the blades are still travelling, so the
    // content arrives with the gate rather than after it.
    const teardown = () => {
      if (this.destroyed) return;
      this.live.set(false);
    };

    if (!core || !top || !bottom) {
      this.emit();
      teardown();
      return;
    }

    const BLADE: [number, number, number, number] = [0.76, 0, 0.24, 1];

    try {
      animate(core, { opacity: [1, 0], transform: ['scale(1)', 'scale(0.97)'] }, { duration: 0.34, ease: 'easeIn' });

      if (seam) {
        animate(
          seam,
          { width: ['0px', '112vw'], opacity: [0, 1, 0.85, 0] },
          { duration: 1.05, delay: 0.22, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
        );
      }

      animate(
        bottom,
        { transform: ['translate3d(0,0,0)', 'translate3d(0,101%,0)'] },
        { duration: 1.0, delay: 0.42, ease: BLADE },
      );

      animate(
        top,
        { transform: ['translate3d(0,0,0)', 'translate3d(0,-101%,0)'] },
        { duration: 1.0, delay: 0.42, ease: BLADE },
      ).then(teardown, teardown);

      // The blades start travelling at 420ms; hand over just before, so the
      // first characters are already rising as the seam splits.
      window.setTimeout(() => this.emit(), 300);
      // Final insurance: if that promise never settles, remove it anyway.
      window.setTimeout(teardown, 2100);
    } catch {
      this.emit();
      teardown();
    }
  }

  private emit(): void {
    if (this.emitted) return;
    this.emitted = true;
    this.stopLoop();
    this.opened.emit();
  }

  private stopLoop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopLoop();
    window.clearTimeout(this.hardTimer);
    this.readiness?.cancel();
    // Never leave the page unable to scroll.
    this.scroller.lock(false);
  }
}
