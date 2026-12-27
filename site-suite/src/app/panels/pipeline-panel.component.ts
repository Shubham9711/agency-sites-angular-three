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

type Node = { id: string; label: string; x: number; y: number; w: number };

/**
 * Data science & engineering: a lineage diagram. One path lights up and a
 * dash travels it, so you can see where a number in the MIS pack came from.
 */
@Component({
  selector: 'app-pipeline-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame title="Pipeline lineage" tag="Sample">
      <svg viewBox="0 0 300 140" class="w-full" role="img" [attr.aria-label]="summary">
        <text class="mx-axis" x="6" y="10">Source</text>
        <text class="mx-axis" x="104" y="10">Transform</text>
        <text class="mx-axis" x="294" y="10" text-anchor="end">Serve</text>

        <g fill="none">
          @for (e of edges; track e.d) {
            <path class="lin-edge" [class.lin-edge-on]="lit() && e.hot" [attr.d]="e.d" />
          }
          @if (lit()) {
            @for (e of edges; track e.d) {
              @if (e.hot) {
                <path class="lin-flow" [attr.d]="e.d" />
              }
            }
          }
        </g>

        @for (n of nodes; track n.id) {
          <g>
            <rect
              class="lin-r"
              [class.lin-r-on]="lit() && hot.includes(n.id)"
              [attr.x]="n.x"
              [attr.y]="n.y"
              [attr.width]="n.w"
              height="22"
              rx="6"
            />
            <text
              class="lin-t"
              [class.lin-t-on]="lit() && hot.includes(n.id)"
              [attr.x]="n.x + n.w / 2"
              [attr.y]="n.y + 14.5"
              text-anchor="middle"
            >
              {{ n.label }}
            </text>
          </g>
        }
      </svg>

      <div class="flex flex-wrap items-center gap-2">
        <span class="pill pill-ok">
          <svg width="8" height="8" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 13 L9 18 L20 6" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" />
          </svg>
          12 of 12 checks passed
        </span>
        <span class="pill pill-flat">Freshness 04:10</span>
        <span class="pill pill-flat">Owner named</span>
      </div>

      <p class="pnl-label">Highlighted: the lineage behind one line of the MIS pack</p>
    </app-panel-frame>
  `,
})
export class PipelinePanelComponent implements AfterViewInit, OnDestroy {
  protected readonly nodes: Node[] = [
    { id: 's0', label: 'CRM', x: 6, y: 24, w: 62 },
    { id: 's1', label: 'Ledger', x: 6, y: 62, w: 62 },
    { id: 's2', label: 'Events', x: 6, y: 100, w: 62 },
    { id: 'm0', label: 'Ingest + validate', x: 104, y: 38, w: 74 },
    { id: 'm1', label: 'Transform + test', x: 104, y: 86, w: 74 },
    { id: 'o0', label: 'Warehouse', x: 232, y: 24, w: 62 },
    { id: 'o1', label: 'MIS pack', x: 232, y: 62, w: 62 },
    { id: 'o2', label: 'Forecast', x: 232, y: 100, w: 62 },
  ];

  /** The lineage that lights up: Ledger -> ingest + validate -> MIS pack. */
  protected readonly hot = ['s1', 'm0', 'o1'];

  protected readonly edges = [
    { d: 'M68 35 C86 35 86 49 104 49', hot: false },
    { d: 'M68 73 C86 73 86 49 104 49', hot: true },
    { d: 'M68 73 C86 73 86 97 104 97', hot: false },
    { d: 'M68 111 C86 111 86 97 104 97', hot: false },
    { d: 'M178 49 C205 49 205 35 232 35', hot: false },
    { d: 'M178 49 C205 49 205 73 232 73', hot: true },
    { d: 'M178 97 C205 97 205 73 232 73', hot: false },
    { d: 'M178 97 C205 97 205 111 232 111', hot: false },
  ];

  protected readonly summary =
    'Illustrative lineage diagram. Three sources feed two transform stages, which serve a warehouse, an MIS pack and a forecast. The highlighted path traces the ledger source through ingest and validate into the MIS pack.';

  protected lit = signal(true);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => this.lit.set(false),
      () => this.motion.after(380, () => this.lit.set(true)),
    );
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
