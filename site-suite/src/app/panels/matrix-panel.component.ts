import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { PanelMotion } from '../core/panel-motion';
import { PanelFrameComponent } from './panel-frame.component';

type Point = { name: string; x: number; y: number; anchor: 'start' | 'end'; stop?: boolean };

/**
 * AI consulting: the use-case scoring matrix. Value against effort, with one
 * candidate marked do-not-build, because saying no is part of the work.
 */
@Component({
  selector: 'app-matrix-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame title="Use-case scoring" tag="Sample">
      <svg viewBox="0 0 300 168" class="w-full" role="img" [attr.aria-label]="summary">
        <g class="mx-grid">
          <line x1="40" y1="14" x2="40" y2="142" />
          <line x1="40" y1="142" x2="288" y2="142" />
          <line x1="164" y1="14" x2="164" y2="142" stroke-dasharray="3 3" />
          <line x1="40" y1="78" x2="288" y2="78" stroke-dasharray="3 3" />
        </g>

        <text class="mx-axis" x="40" y="156">Effort low</text>
        <text class="mx-axis" x="288" y="156" text-anchor="end">Effort high</text>
        <text class="mx-axis" x="34" y="20" text-anchor="end" transform="rotate(-90 34 20)">Value</text>

        @for (p of points; track p.name) {
          <g class="mx-pt" [style.opacity]="shown() ? 1 : 0" [style.transitionDelay.ms]="delay(p)">
            <circle
              class="mx-dot"
              [class.mx-dot-stop]="p.stop"
              [attr.cx]="p.x"
              [attr.cy]="p.y"
              r="5.5"
            />
            @if (p.stop) {
              <path
                [attr.d]="'M' + (p.x - 2.6) + ' ' + (p.y - 2.6) + 'L' + (p.x + 2.6) + ' ' + (p.y + 2.6)"
                stroke="#fff"
                stroke-width="1.8"
                stroke-linecap="round"
              />
              <path
                [attr.d]="'M' + (p.x + 2.6) + ' ' + (p.y - 2.6) + 'L' + (p.x - 2.6) + ' ' + (p.y + 2.6)"
                stroke="#fff"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            }
            <text
              class="mx-tag"
              [attr.x]="p.anchor === 'start' ? p.x + 9 : p.x - 9"
              [attr.y]="p.y + 3"
              [attr.text-anchor]="p.anchor"
            >
              {{ p.name }}
            </text>
          </g>
        }
      </svg>

      <ul class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <li class="flex items-center gap-1.5">
          <span class="block h-2 w-2 rounded-full bg-seq-5" aria-hidden="true"></span>
          <span class="pnl-label">Build, ranked</span>
        </li>
        <li class="flex items-center gap-1.5">
          <span class="pill pill-stop">
            <svg width="8" height="8" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
            </svg>
            Do not build
          </span>
        </li>
      </ul>

      <p class="pnl-label">Each candidate carries an effort estimate, a risk note and a verdict</p>
    </app-panel-frame>
  `,
})
export class MatrixPanelComponent implements AfterViewInit, OnDestroy {
  protected readonly points: Point[] = [
    { name: 'Invoice triage', x: 74, y: 38, anchor: 'start' },
    { name: 'MIS automation', x: 108, y: 64, anchor: 'start' },
    { name: 'Churn score', x: 152, y: 28, anchor: 'start' },
    { name: 'Lead routing', x: 122, y: 112, anchor: 'start' },
    { name: 'Doc search', x: 206, y: 74, anchor: 'start' },
    { name: 'All-channel chatbot', x: 254, y: 126, anchor: 'end', stop: true },
  ];

  protected readonly summary =
    'Illustrative scatter of six candidate AI use cases plotted by value against effort. Five are ranked for build; an all-channel chatbot sits at high effort and low value and is marked do not build.';

  protected shown = signal(true);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();

  protected delay(p: Point): number {
    return this.points.indexOf(p) * 110;
  }

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => this.shown.set(false),
      () => this.shown.set(true),
    );
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
