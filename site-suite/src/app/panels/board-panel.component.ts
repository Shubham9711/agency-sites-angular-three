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

type Card = { id: string; what: string; col: 0 | 1 | 2 };

/**
 * Web & app development: the sprint board and the preview link.
 * A card moves from build to review, which is how a client sees progress.
 */
@Component({
  selector: 'app-board-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame title="Sprint board" tag="Sample">
      <div class="grid grid-cols-3 gap-1.5">
        @for (col of columns; track col.name) {
          <div class="kb-col">
            <span class="pnl-label truncate">{{ col.name }}</span>
            @for (c of cardsIn(col.i); track c.id) {
              <div class="kb-card" [class.kb-card-on]="moved() && c.id === mover">
                <span class="block truncate">{{ c.what }}</span>
                <span class="pnl-label mt-0.5 block">{{ c.id }}</span>
              </div>
            }
          </div>
        }
      </div>

      <div class="flex items-center gap-2 rounded-lg border border-hair bg-chalk px-2 py-1.5">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" class="shrink-0 text-ok" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2" />
          <path d="M7.5 12.3 L10.6 15.4 L16.5 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
        </svg>
        <span class="pnum min-w-0 flex-1 truncate">preview.example.test/build-214</span>
        <span class="pill pill-ok">Build passed</span>
      </div>

      <p class="pnl-label">Every increment ships behind a preview link you can click before it goes live</p>
    </app-panel-frame>
  `,
})
export class BoardPanelComponent implements AfterViewInit, OnDestroy {
  protected readonly columns = [
    { name: 'Backlog', i: 0 as const },
    { name: 'In build', i: 1 as const },
    { name: 'Review', i: 2 as const },
  ];

  protected readonly mover = 'UI-214';

  protected cards = signal<Card[]>([
    { id: 'UI-219', what: 'Empty states', col: 0 },
    { id: 'UI-221', what: 'Export to PDF', col: 0 },
    { id: 'UI-214', what: 'Search filters', col: 2 },
    { id: 'UI-216', what: 'Role permissions', col: 1 },
    { id: 'UI-208', what: 'Onboarding flow', col: 2 },
  ]);

  protected moved = signal(true);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private motion = new PanelMotion();

  protected cardsIn(i: 0 | 1 | 2): Card[] {
    return this.cards().filter((c) => c.col === i);
  }

  ngAfterViewInit(): void {
    this.motion.observe(
      this.host.nativeElement,
      () => {
        this.moved.set(false);
        this.place(1);
      },
      () => {
        this.motion.after(1200, () => {
          this.place(2);
          this.moved.set(true);
        });
      },
    );
  }

  private place(col: 0 | 1 | 2): void {
    this.cards.update((list) => list.map((c) => (c.id === this.mover ? { ...c, col } : c)));
  }

  ngOnDestroy(): void {
    this.motion.destroy();
  }
}
