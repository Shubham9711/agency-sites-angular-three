import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  input,
} from '@angular/core';
import { scroll } from 'motion';
import { finePointer, isMobile, reducedMotion } from '../core/media';
import type { FieldHandle } from './field-engine';

/**
 * Host for the signature canvas. Three jobs and nothing else:
 *
 *  1. Keep the heavy engine out of the initial bundle. The import is dynamic,
 *     so esbuild emits field-engine as its own chunk that is only requested
 *     once a real browser with real motion permission asks for it.
 *  2. Refuse to run when it should not: reduced motion, or no 2D context.
 *  3. Hand the engine a scroll progress value and a master opacity, then tear
 *     everything down on destroy.
 *
 * The host box is sized by .field-host (position:fixed; inset:0), so the
 * canvas can never collapse to a 1x1 strip.
 */
@Component({
  selector: 'app-field',
  standalone: true,
  template: `
    <div class="field-host" aria-hidden="true">
      <canvas #cv class="field-canvas" style="opacity:0;transition:opacity .9s ease"></canvas>
    </div>
  `,
})
export class FieldComponent implements AfterViewInit, OnDestroy {
  /** Id of the element whose scroll range drives the effect. */
  driver = input<string>('');

  @ViewChild('cv') cv?: ElementRef<HTMLCanvasElement>;

  private handle: FieldHandle | null = null;
  private stops: VoidFunction[] = [];
  private gone = false;

  async ngAfterViewInit(): Promise<void> {
    if (reducedMotion()) return;
    const canvas = this.cv?.nativeElement;
    if (!canvas) return;

    let startField: typeof import('./field-engine').startField;
    try {
      ({ startField } = await import('./field-engine'));
    } catch {
      return; // The page is complete without it.
    }
    if (this.gone) return;

    try {
      this.handle = startField(canvas, { pointer: finePointer(), small: isMobile() });
    } catch {
      this.handle = null;
    }
    if (!this.handle) return;

    const h = this.handle;
    h.setVisible(1);

    const target = this.driver() ? document.getElementById(this.driver()) : null;

    try {
      if (target) {
        this.stops.push(
          scroll((p: number) => h.setProgress(p), {
            target,
            offset: ['start start', 'end start'] as never,
          }),
        );
      }
      // Master fade. The gate's own choreography finishes at roughly one
      // viewport of scrolling, so the layer holds full strength until then and
      // is gone by 1.5 viewports - after which the engine idles.
      this.stops.push(
        scroll((_p: number, info: { y: { current: number } }) => {
          const vh = Math.max(1, window.innerHeight);
          const t = (info.y.current / vh - 1.05) / 0.45;
          h.setVisible(1 - Math.min(1, Math.max(0, t)));
        }),
      );
    } catch {
      h.setProgress(0.35);
      h.setVisible(1);
    }
  }

  ngOnDestroy(): void {
    this.gone = true;
    for (const s of this.stops) {
      try {
        s();
      } catch {
        /* ignore */
      }
    }
    this.stops = [];
    this.handle?.destroy();
    this.handle = null;
  }
}
