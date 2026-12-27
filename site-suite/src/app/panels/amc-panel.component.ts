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

/**
 * AMC for digital products: the status board.
 * One tile flips to "Patch" and clears again, which is the whole point of the
 * retainer - the boring months are the product.
 */
@Component({
  selector: 'app-amc-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame title="AMC status board" tag="Sample">
      <div class="flex items-center gap-2">
        <span class="pnl-label">Monitored assets</span>
        <span class="ml-auto flex items-center gap-1.5">
          <span class="pnl-pulse block h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true"></span>
          <span class="pnl-label">Polling</span>
        </span>
      </div>

      <ul class="grid grid-cols-2 gap-2 sm:grid-cols-3">
        @for (a of assets; track a.name) {
          <li class="ops-tile" [class.ops-tile-warn]="patching() === a.name">
            <span class="pnl-label truncate">{{ a.name }}</span>
            <span class="flex items-center justify-between gap-1">
              <span class="pnum">{{ patching() === a.name ? '--' : a.uptime }}</span>
              @if (patching() === a.name) {
                <span class="pill pill-warn">
                  <svg width="8" height="8" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3 L22 20 H2 Z" fill="currentColor" />
                  </svg>
                  Patch
                </span>
              } @else {
                <span class="pill pill-ok">
                  <svg width="8" height="8" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M4 13 L9 18 L20 6"
                      stroke="currentColor"
                      stroke-width="4"
                      fill="none"
                      stroke-linecap="round"
                    />
                  </svg>
                  OK
                </span>
              }
            </span>
          </li>
        }
      </ul>

      <div class="flex flex-col gap-1">
        <span class="pnl-label">Patch queue</span>
        @for (p of queue; track p.id) {
          <div class="prow" [class.prow-on]="patching() === p.asset">
            <span class="pnum">{{ p.id }}</span>
            <span class="prow-name flex-1">{{ p.what }}</span>
            <span class="pill" [class.pill-warn]="patching() === p.asset" [class.pill-flat]="patching() !== p.asset">
              {{ patching() === p.asset ? 'Applying' : 'Queued' }}
            </span>
          </div>
        }
      </div>

      <div>
        <div class="flex items-baseline justify-between gap-2">
          <span class="pnl-h">Response time against SLA</span>
          <span class="pnl-label">Target 4h</span>
        </div>
        <div class="relative mt-2 h-5 rounded-md bg-hair-2" aria-hidden="true">
          <div
            class="h-5 rounded-md bg-seq-5 transition-[width] duration-[900ms] ease-out"
            [style.width.%]="grown() ? 45 : 2"
          ></div>
          <span class="absolute inset-y-0 left-[66%] w-px bg-night-3"></span>
          <span class="pnl-label absolute -top-0.5 left-[68%] px-1">SLA</span>
        </div>
        <p class="mt-1.5 pnl-label">Sample median 1.8h across the quarter</p>
      </div>
    </app-panel-frame>
  `,
})
export class AmcPanelComponent implements AfterViewInit, OnDestroy {
  protected readonly assets = [
    { name: 'Marketing site', uptime: '99.98%' },
    { name: 'Customer app', uptime: '99.95%' },
    { name: 'Billing API', uptime: '99.99%' },
    { name: 'Data pipeline', uptime: '99.90%' },
    { name: 'MIS dashboard', uptime: '99.97%' },
    { name: 'Scoring model', uptime: '99.93%' },
  ];

  protected readonly queue = [
    { id: 'P-01', asset: 'Customer app', what: 'Dependency bump, minor' },
    { id: 'P-02', asset: 'Billing API', what: 'TLS certificate renewal' },
    { id: 'P-03', asset: 'Scoring model', what: 'Drift check and retrain' },
  ];

  protected patching = signal('');
  protected grown = signal(true);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();
  private step = 0;

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => this.grown.set(false),
      () => {
        this.grown.set(true);
        this.motion.after(900, () => this.tick());
        this.motion.every(4200, () => this.tick());
      },
    );
  }

  /** Flip a tile to amber, then clear it: patch applied, nothing to see. */
  private tick(): void {
    const target = this.queue[this.step % this.queue.length].asset;
    this.step += 1;
    this.patching.set(target);
    this.motion.after(1900, () => this.patching.set(''));
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
