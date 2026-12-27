import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { CountUpDirective } from '../core/count-up.directive';
import { PanelMotion } from '../core/panel-motion';
import { PanelFrameComponent } from './panel-frame.component';

type Line = { name: string; amount: string; state: 'ok' | 'warn'; note: string };

/**
 * Accounting & bookkeeping: the monthly MIS pack.
 * Figures are round index numbers on purpose - no client ever had these.
 */
@Component({
  selector: 'app-mis-panel',
  standalone: true,
  imports: [PanelFrameComponent, CountUpDirective],
  template: `
    <app-panel-frame title="Monthly MIS pack" tag="Sample">
      <div class="grid grid-cols-3 gap-2">
        <div class="tile">
          <span class="tile-num" [appCountUp]="1.2" suffix="M" [decimals]="1">1.2M</span>
          <span class="tile-cap">Cash position</span>
        </div>
        <div class="tile">
          <span class="tile-num" [appCountUp]="38" suffix="%">38%</span>
          <span class="tile-cap">Gross margin</span>
        </div>
        <div class="tile">
          <span class="tile-num" [appCountUp]="7">7</span>
          <span class="tile-cap">Months runway</span>
        </div>
      </div>

      <div>
        <div class="flex items-baseline justify-between gap-2">
          <span class="pnl-h">Revenue by month</span>
          <span class="pnl-label">Index, 100 = best month</span>
        </div>
        <div class="bar-track mt-2" aria-hidden="true">
          @for (b of bars; track b.month) {
            <div class="bar" [class.bar-mute]="!b.last" [style.height.%]="grown() ? b.value : 2"></div>
          }
        </div>
        <div class="mt-1 flex gap-[2px]" aria-hidden="true">
          @for (b of bars; track b.month) {
            <span class="pnl-label min-w-0 flex-1 text-center">{{ b.month }}</span>
          }
        </div>
        <table class="sr-only-text">
          <caption>
            Illustrative revenue index by month, best month equals 100
          </caption>
          <tbody>
            @for (b of bars; track b.month) {
              <tr>
                <th scope="row">{{ b.month }}</th>
                <td>{{ b.value }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="flex flex-col gap-1">
        <span class="pnl-label">Ledger review</span>
        @for (line of lines; track line.name) {
          <div class="prow" [class.prow-on]="focus() === line.name">
            <span class="prow-name flex-1">{{ line.name }}</span>
            <span class="pnum">{{ line.amount }}</span>
            <span class="pill" [class.pill-ok]="line.state === 'ok'" [class.pill-warn]="line.state === 'warn'">
              {{ line.state === 'ok' ? 'Tied' : 'Review' }}
            </span>
          </div>
        }
      </div>
    </app-panel-frame>
  `,
})
export class MisPanelComponent implements AfterViewInit, OnDestroy {
  protected readonly bars = [
    { month: 'Apr', value: 60, last: false },
    { month: 'May', value: 70, last: false },
    { month: 'Jun', value: 65, last: false },
    { month: 'Jul', value: 80, last: false },
    { month: 'Aug', value: 90, last: false },
    { month: 'Sep', value: 85, last: false },
    { month: 'Oct', value: 100, last: true },
  ];

  protected readonly lines: Line[] = [
    { name: 'Receivables', amount: '420K', state: 'ok', note: 'tied' },
    { name: 'Payables', amount: '180K', state: 'warn', note: 'review' },
    { name: 'Payroll & statutory', amount: '310K', state: 'ok', note: 'tied' },
  ];

  protected grown = signal(true);
  protected focus = signal('');

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => this.grown.set(false),
      () => {
        this.grown.set(true);
        this.motion.after(1100, () => this.cycle(0));
      },
    );
  }

  private cycle(i: number): void {
    const names = this.lines.map((l) => l.name);
    this.focus.set(names[i % names.length]);
    this.motion.every(2600, () => {
      i += 1;
      this.focus.set(names[i % names.length]);
    });
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
