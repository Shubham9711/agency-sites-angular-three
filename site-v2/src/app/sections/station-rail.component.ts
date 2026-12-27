import { AfterViewInit, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { SmoothScrollService } from '../core/smooth-scroll.service';
import { STATIONS } from '../data/story';

/**
 * Room navigation. A vertical rail on the right at `lg` and up, a pill of
 * dots along the bottom below it. It reads the panel positions itself rather
 * than being wired to the floor section, so it works in both the pinned and
 * the stacked layout.
 */
@Component({
  selector: 'app-station-rail',
  standalone: true,
  template: `
    <nav
      aria-label="The seven rooms"
      class="pointer-events-none fixed inset-x-0 bottom-4 z-40 transition-opacity duration-500 lg:inset-x-auto lg:bottom-auto lg:right-5 lg:top-1/2 lg:-translate-y-1/2"
      [class.opacity-0]="!visible()"
      [style.visibility]="visible() ? 'visible' : 'hidden'"
    >
      <ol
        class="lantern-glass pointer-events-auto mx-auto flex w-fit items-center gap-1 rounded-full px-3 py-2 lg:flex-col lg:gap-2 lg:px-2 lg:py-3"
      >
        @for (st of stations; track st.slug; let i = $index) {
          <li class="group relative flex items-center">
            <button
              type="button"
              (click)="go(st.slug)"
              [attr.aria-label]="st.n + '. ' + st.chapter + ' - ' + st.pillar"
              [attr.aria-current]="active() === i ? 'true' : null"
              class="rail-dot grid h-7 w-7 place-items-center rounded-full border border-cream/20"
              [style.background]="active() === i ? st.accent : 'transparent'"
              [style.borderColor]="active() === i ? st.accent : null"
            >
              <span
                aria-hidden="true"
                class="mono text-[8px]"
                [style.color]="active() === i ? '#0b1020' : 'rgba(238,241,255,0.55)'"
                >{{ st.n }}</span
              >
            </button>
            <span
              aria-hidden="true"
              class="lantern-glass pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] text-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 lg:block"
            >
              <span class="mono text-[9px]" [style.color]="st.accent">{{ st.chapter }}</span>
              <span class="ml-2 text-cream/70">{{ st.pillar }}</span>
            </span>
          </li>
        }
      </ol>
    </nav>
  `,
})
export class StationRailComponent implements AfterViewInit {
  protected stations = STATIONS;
  private smooth = inject(SmoothScrollService);

  protected active = signal(0);
  private inView = signal(false);
  protected visible = computed(() => this.inView());

  private frame = 0;

  constructor() {
    const run = () => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.measure();
      });
    };
    window.addEventListener('scroll', run, { passive: true });
    window.addEventListener('resize', run);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('scroll', run);
      window.removeEventListener('resize', run);
      cancelAnimationFrame(this.frame);
    });
  }

  ngAfterViewInit() {
    this.measure();
  }

  private measure() {
    const vh = window.innerHeight;
    const mid = vh * 0.5;
    let best = -1;
    let bestGap = Number.POSITIVE_INFINITY;
    let anyInView = false;

    STATIONS.forEach((st, i) => {
      const el = document.getElementById('station-' + st.slug);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) anyInView = true;
      if (r.top <= mid && r.bottom > mid) {
        best = i;
        bestGap = 0;
        return;
      }
      if (bestGap === 0) return;
      const gap = Math.abs((r.top + r.bottom) / 2 - mid);
      if (r.bottom > 0 && r.top < vh && gap < bestGap) {
        best = i;
        bestGap = gap;
      }
    });

    this.inView.set(anyInView);
    if (best >= 0) this.active.set(best);
  }

  protected go(slug: string) {
    if (!this.smooth.scrollToId('station-' + slug)) {
      document.getElementById('station-' + slug)?.scrollIntoView({ block: 'start' });
    }
  }
}
