import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { PanelMotion } from '../core/panel-motion';
import { PanelFrameComponent } from './panel-frame.component';

const R = 26;
const CIRC = 2 * Math.PI * R;

/** AI education: a cohort curriculum card with a progress ring. */
@Component({
  selector: 'app-curriculum-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame title="Cohort curriculum" tag="Sample">
      <div class="flex items-center gap-3">
        <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Sample cohort progress: 5 of 8 modules complete">
          <circle class="ring-track" cx="32" cy="32" r="26" fill="none" stroke-width="6" />
          <circle
            class="ring-val"
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke-width="6"
            transform="rotate(-90 32 32)"
            [attr.stroke-dasharray]="circ"
            [attr.stroke-dashoffset]="offset()"
          />
          <text
            x="32"
            y="36"
            text-anchor="middle"
            font-size="15"
            font-weight="600"
            fill="currentColor"
            class="text-night"
          >
            62%
          </text>
        </svg>
        <div class="min-w-0">
          <p class="pnl-h">GenAI for working teams</p>
          <p class="pnl-label mt-1">Module 5 of 8 &middot; Mixed cohort, 14 seats</p>
          <div class="mt-1.5 flex flex-wrap gap-1">
            <span class="pill pill-flat">Level 1 &mdash; literacy</span>
            <span class="pill pill-ok">Level 2 &mdash; applied</span>
          </div>
        </div>
      </div>

      <ul class="flex flex-col gap-1">
        @for (m of modules; track m.n) {
          <li class="prow" [class.prow-on]="active() === m.n">
            <span class="pnum w-6">{{ m.n }}</span>
            <span class="prow-name flex-1">{{ m.title }}</span>
            <span class="pnl-label">{{ m.level }}</span>
            <span
              class="pill"
              [class.pill-ok]="m.state === 'done'"
              [class.pill-warn]="m.state === 'now'"
              [class.pill-flat]="m.state === 'next'"
              >{{ m.state === 'done' ? 'Done' : m.state === 'now' ? 'In session' : 'Next' }}</span
            >
          </li>
        }
      </ul>

      <p class="pnl-label">Assessment: one artefact per module, kept by the learner</p>
    </app-panel-frame>
  `,
})
export class CurriculumPanelComponent implements AfterViewInit, OnDestroy {
  protected readonly circ = CIRC.toFixed(2);

  protected readonly modules = [
    { n: '04', title: 'Prompt patterns for your own documents', level: 'L1', state: 'done' },
    { n: '05', title: 'Judgement: where not to trust a model', level: 'L2', state: 'now' },
    { n: '06', title: 'Working with your real data shapes', level: 'L2', state: 'next' },
    { n: '07', title: 'Review, evaluation and sign-off', level: 'L3', state: 'next' },
  ];

  protected progress = signal(0.62);
  protected active = signal('05');
  protected offset = computed(() => (CIRC * (1 - this.progress())).toFixed(2));

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => this.progress.set(0),
      () => this.progress.set(0.62),
    );
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
