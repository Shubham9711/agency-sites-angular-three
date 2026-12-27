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

type Stage = { name: string; pct: number; count: string; hue: string };

/** Growth marketing: a funnel plus the experiment log that moves it. */
@Component({
  selector: 'app-funnel-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame title="Funnel and experiments" tag="Sample">
      <div class="flex flex-col gap-1.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="pnl-h">Acquisition funnel</span>
          <span class="pnl-label">Round sample volumes</span>
        </div>
        @for (s of stages; track s.name) {
          <div class="fun-row">
            <span class="pnl-label w-[74px] shrink-0 truncate">{{ s.name }}</span>
            <span class="min-w-0 flex-1" aria-hidden="true">
              <span class="fun-bar" [style.width.%]="grown() ? s.pct : 2" [style.background]="s.hue"></span>
            </span>
            <span class="pnum w-[50px] shrink-0 text-right">{{ s.count }}</span>
          </div>
        }
        <table class="sr-only-text">
          <caption>
            Illustrative funnel volumes, round sample numbers
          </caption>
          <tbody>
            @for (s of stages; track s.name) {
              <tr>
                <th scope="row">{{ s.name }}</th>
                <td>{{ s.count }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="flex flex-col gap-1">
        <span class="pnl-label">Experiment log</span>
        @for (e of experiments; track e.id) {
          <div class="prow" [class.prow-on]="e.id === promoted()">
            <span class="pnum">{{ e.id }}</span>
            <span class="prow-name flex-1">{{ e.what }}</span>
            @if (e.id === promoted()) {
              <span class="pill pill-ok">Shipped</span>
            } @else {
              <span class="pill" [class.pill-warn]="e.state === 'running'" [class.pill-flat]="e.state !== 'running'">
                {{ e.state === 'running' ? 'Running' : e.state === 'flat' ? 'No effect' : 'Shipped' }}
              </span>
            }
          </div>
        }
        <p class="pnl-label mt-0.5">A result with no effect is still a result worth writing down</p>
      </div>
    </app-panel-frame>
  `,
})
export class FunnelPanelComponent implements AfterViewInit, OnDestroy {
  protected readonly stages: Stage[] = [
    { name: 'Visits', pct: 100, count: '10,000', hue: 'var(--color-seq-1)' },
    { name: 'Engaged', pct: 72, count: '4,000', hue: 'var(--color-seq-2)' },
    { name: 'Enquiries', pct: 48, count: '800', hue: 'var(--color-seq-3)' },
    { name: 'Qualified', pct: 30, count: '200', hue: 'var(--color-seq-4)' },
    { name: 'Won', pct: 16, count: '40', hue: 'var(--color-seq-5)' },
  ];

  protected readonly experiments = [
    { id: 'E-104', what: 'Headline, plain vs technical', state: 'running' },
    { id: 'E-105', what: 'Pricing page, shape before price', state: 'shipped' },
    { id: 'E-106', what: 'Email cadence, weekly vs fortnightly', state: 'flat' },
  ];

  protected grown = signal(true);
  protected promoted = signal('');

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => this.grown.set(false),
      () => {
        this.grown.set(true);
        this.motion.after(1600, () => this.promoted.set('E-104'));
        this.motion.after(5200, () => this.promoted.set(''));
        this.motion.every(7200, () => {
          this.promoted.set('E-104');
          this.motion.after(3600, () => this.promoted.set(''));
        });
      },
    );
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
