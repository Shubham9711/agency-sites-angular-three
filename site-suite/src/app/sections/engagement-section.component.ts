import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { scroll } from 'motion';
import { reducedMotion } from '../core/media';
import { SmoothScrollService } from '../core/smooth-scroll.service';
import { PROCESS } from '../data/site';
import { EngagementPanelComponent } from '../panels/engagement-panel.component';

/**
 * The sticky section. One panel holds its place while the copy beside it moves
 * through the five real steps of an engagement, driven by scroll progress.
 *
 * Below `lg` and under `prefers-reduced-motion` the scroll driver is not
 * attached at all: the runway collapses and the step rail becomes the control,
 * so every word stays reachable by tap and by keyboard.
 */
@Component({
  selector: 'app-engagement-section',
  standalone: true,
  imports: [EngagementPanelComponent],
  template: `
    <section id="approach" class="relative" #track>
      <div class="sticky top-0">
        <div class="shell flex min-h-screen flex-col justify-center py-16 lg:py-20">
          <p class="eyebrow">How an engagement runs</p>
          <div class="mt-5 grid gap-9 lg:mt-7 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div class="lg:col-span-6">
              <h2 class="text-[clamp(1.9rem,4.4vw,3rem)]">
                Five steps, and the fourth
                <span class="serifline text-ember-300">is the one most firms skip.</span>
              </h2>

              <div class="mt-5 min-h-[132px]">
                @for (i of [active()]; track i) {
                  <div class="morph-in">
                    <p class="mono text-[10px] text-ember">{{ process[i].tag }}</p>
                    <p class="mt-3 text-lg font-semibold tracking-[-0.02em] text-cream">{{ process[i].caption }}</p>
                    <p class="lede mt-2 text-[0.9375rem]">{{ process[i].body }}</p>
                  </div>
                }
              </div>

              <ul class="mt-6 flex flex-col gap-1" role="list">
                @for (p of process; track p.number) {
                  <li>
                    <button
                      type="button"
                      class="step-btn"
                      [class.step-on]="$index === active()"
                      [attr.aria-current]="$index === active() ? 'step' : null"
                      (click)="select($index)"
                    >
                      <span class="step-n">{{ p.number }}</span>
                      <span class="min-w-0">
                        <span class="block text-[0.9375rem] font-semibold tracking-[-0.015em] text-cream">{{
                          p.name
                        }}</span>
                        @if ($index === active()) {
                          <span class="mono mt-1 block text-[9px] text-faint">{{ p.chips }}</span>
                        }
                      </span>
                    </button>
                  </li>
                }
              </ul>
            </div>

            <div class="relative lg:col-span-6">
              <span class="glow glow-ember left-0 top-10 h-52 w-52 lg:-left-6" aria-hidden="true"></span>
              <div class="relative">
                <app-engagement-panel [step]="active()" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Scroll runway for the sticky panel. Present only where the driver is. -->
      @if (runway()) {
        <div class="h-[400vh]" aria-hidden="true"></div>
      }
    </section>
  `,
})
export class EngagementSectionComponent implements AfterViewInit, OnDestroy {
  protected readonly process = PROCESS;
  protected active = signal(0);
  protected runway = signal(false);

  private track = viewChild.required<ElementRef<HTMLElement>>('track');
  private scroller = inject(SmoothScrollService);
  private stop?: VoidFunction;
  private settle = 0;
  private media?: MediaQueryList;
  private onMedia = () => this.sync();

  ngAfterViewInit(): void {
    if (reducedMotion()) return;
    this.media = window.matchMedia('(min-width: 1024px)');
    this.media.addEventListener('change', this.onMedia);
    this.sync();
  }

  private sync(): void {
    const wide = this.media?.matches === true;
    this.runway.set(wide);
    this.stop?.();
    this.stop = undefined;
    if (!wide) {
      this.active.set(0);
      return;
    }
    // Let the runway land in the DOM before measuring it.
    window.clearTimeout(this.settle);
    this.settle = window.setTimeout(() => {
      if (!this.runway()) return;
      this.scroller.refresh();
      try {
        this.stop = scroll(
          (progress: number) => {
            const i = Math.min(this.process.length - 1, Math.max(0, Math.floor(progress * this.process.length)));
            if (i !== this.active()) this.active.set(i);
          },
          { target: this.track().nativeElement, offset: ['start start', 'end start'] },
        );
      } catch {
        this.runway.set(false);
      }
    }, 0);
  }

  protected select(i: number): void {
    this.active.set(i);
    if (!this.runway()) return;
    const el = this.track().nativeElement;
    const runway = el.offsetHeight - window.innerHeight;
    if (runway <= 0) return;
    const y = el.offsetTop + ((i + 0.5) / this.process.length) * runway;
    this.scroller.scrollToY(y);
  }

  ngOnDestroy(): void {
    this.stop?.();
    window.clearTimeout(this.settle);
    this.media?.removeEventListener('change', this.onMedia);
  }
}
