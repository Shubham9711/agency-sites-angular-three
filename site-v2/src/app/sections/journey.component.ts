import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrchardComponent } from '../ui/orchard.component';
import { HotspotCardComponent } from '../ui/hotspot-card.component';
import { PlateComponent } from '../ui/plate.component';
import { SplitHeadingComponent } from '../ui/split-heading.component';
import { Hotspot, STATIONS } from '../data/story';
import { mediaSignal } from '../core/media';

type Open = { station: number; id: string };

/**
 * The floor of the firm. One room is pinned behind the page while seven panels
 * of copy scroll over it; scroll position decides which room is being looked
 * into and how far through it we are.
 *
 * The copy lives in normal document flow, so every word is present and in
 * order with the canvas missing, broken or switched off. Below `lg`, or with
 * reduced motion asked for, the pinned stage is dropped entirely and the seven
 * panels become seven ordinary stacked sections - and there the photograph of
 * the room, not the canvas, carries the visual.
 */
@Component({
  selector: 'app-journey',
  standalone: true,
  imports: [RouterLink, OrchardComponent, HotspotCardComponent, PlateComponent, SplitHeadingComponent],
  template: `
    <section id="services" aria-labelledby="journey-title" class="relative">
      <h2 id="journey-title" class="sr-only">Seven rooms on the floor of the firm</h2>

      <!-- The pinned room. Decorative: all of its content is below as text. -->
      @if (cinematic()) {
        <div
          aria-hidden="true"
          class="pointer-events-none fixed inset-0 z-10 transition-opacity duration-700"
          [class.opacity-0]="!engaged()"
          [style.visibility]="engaged() ? 'visible' : 'hidden'"
        >
          <div class="vignette grain absolute inset-0">
            <app-orchard [station]="active()" [local]="local()" [paused]="!engaged()" />
          </div>
        </div>
      }

      <div class="relative z-20">
        @for (st of stations; track st.slug; let i = $index) {
          <article
            #panel
            [id]="'station-' + st.slug"
            [attr.aria-labelledby]="'st-' + st.slug"
            [class]="cinematic() ? 'relative min-h-[180svh]' : 'relative border-t hairline'"
          >
            <div
              [class]="
                cinematic()
                  ? 'sticky top-0 flex h-[100svh] items-center overflow-hidden'
                  : 'py-16 md:py-24'
              "
            >
              @if (cinematic()) {
                <div
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-night via-night/85 to-transparent lg:w-3/5"
                ></div>

                <!-- The photograph of the room, beside the model rather than over it. -->
                @if (st.image; as img) {
                  <div
                    class="pointer-events-none absolute right-8 top-28 z-10 w-[clamp(12rem,19vw,18rem)] transition-opacity duration-700"
                    [style.opacity]="stepOn(i, 0.2) ? 1 : 0"
                  >
                    <app-plate class="relative aspect-[3/2] w-full" [image]="img" [accent]="st.accent" [n]="st.n" />
                  </div>
                }
              }

              <div class="relative mx-auto w-full max-w-[1400px] px-6 md:px-10">
                <!-- No WebGL here: the photograph of the room is the visual. -->
                @if (!cinematic()) {
                  <div class="relative mb-10 h-[38svh] min-h-[13rem]">
                    @if (st.image; as img) {
                      <app-plate class="absolute inset-0" [image]="img" [accent]="st.accent" [n]="st.n" />
                    } @else {
                      <div
                        aria-hidden="true"
                        class="vignette grain absolute inset-0 overflow-hidden rounded-2xl border hairline"
                        [style.background]="wash(st.accent)"
                      >
                        <span class="figure absolute bottom-3 left-5 text-5xl text-cream/15">{{ st.n }}</span>
                      </div>
                    }
                    <div class="absolute inset-0">
                      @for (h of st.hotspots; track h.id) {
                        <div class="absolute -translate-x-1/2 -translate-y-1/2" [style.left.%]="h.x" [style.top.%]="h.y">
                          <button
                            type="button"
                            [id]="btnId(st.slug, h)"
                            class="hotspot"
                            [style.--hs]="st.accent"
                            [attr.aria-expanded]="isOpen(i, h)"
                            [attr.aria-controls]="cardId(st.slug, h)"
                            (click)="toggle(i, h)"
                          >
                            <span aria-hidden="true" class="h-1.5 w-1.5 rounded-full" [style.background]="st.accent"></span>
                            <span class="sr-only">{{ h.label }}</span>
                          </button>
                        </div>
                      }
                    </div>
                  </div>

                  @if (openOn(i); as h) {
                    <div class="mb-10">
                      <app-hotspot-card
                        [label]="h.label"
                        [body]="h.body"
                        [accent]="st.accent"
                        [panelId]="cardId(st.slug, h)"
                        (closed)="open.set(null)"
                      />
                    </div>
                  }
                }

                <div
                  class="transition-opacity duration-500"
                  [class]="cinematic() ? 'max-w-[36rem]' : ''"
                  [style.opacity]="fade(i)"
                >
                  <p class="mono text-[10px]" [style.color]="st.accent">
                    Room {{ st.n }} &middot; {{ st.pillar }}
                  </p>

                  <app-split-heading
                    class="mt-5"
                    [level]="3"
                    [headingId]="'st-' + st.slug"
                    [accent]="st.accent"
                    cls="font-serif text-[clamp(2.4rem,6vw,4.75rem)] font-normal leading-[0.95] tracking-[-0.02em] text-cream"
                    [lines]="[{ text: st.chapter }]"
                  />

                  <p class="measure mt-6 font-serif text-xl italic leading-snug text-cream/85 md:text-2xl">
                    {{ st.line }}
                  </p>

                  <ul class="mt-8 space-y-4">
                    @for (b of st.beats; track b; let bi = $index) {
                      <li
                        class="measure flex gap-4 text-[15px] leading-relaxed text-cream/70 transition-all duration-700"
                        [style.opacity]="beatOn(i, bi) ? 1 : 0"
                        [style.transform]="beatOn(i, bi) ? null : 'translateY(14px)'"
                      >
                        <span aria-hidden="true" class="mt-[0.6em] h-px w-6 shrink-0" [style.background]="st.accent"></span>
                        <span>{{ b }}</span>
                      </li>
                    }
                  </ul>

                  <p
                    class="measure mt-8 border-l-2 pl-5 text-[15px] leading-relaxed text-cream/85 transition-all duration-700 md:text-base"
                    [style.borderColor]="st.accent"
                    [style.opacity]="stepOn(i, 0.46) ? 1 : 0"
                    [style.transform]="stepOn(i, 0.46) ? null : 'translateY(14px)'"
                  >
                    {{ st.bridge }}
                  </p>

                  <p
                    class="mt-8 transition-all duration-700"
                    [style.opacity]="stepOn(i, 0.58) ? 1 : 0"
                    [style.transform]="stepOn(i, 0.58) ? null : 'translateY(14px)'"
                  >
                    <a
                      [routerLink]="['/services', st.slug]"
                      class="mono group inline-flex items-center gap-3 rounded-full border px-6 py-3.5 text-[10px] font-semibold text-cream transition hover:bg-cream hover:text-night"
                      [style.borderColor]="st.accent"
                    >
                      {{ st.cta }}
                      <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </article>
        }
      </div>

      <!-- Hotspots ride above the copy so a marker is never trapped behind it. -->
      @if (cinematic()) {
        <div
          class="pointer-events-none fixed inset-0 z-40 transition-opacity duration-500"
          [class.opacity-0]="!spotsVisible()"
          [style.visibility]="spotsVisible() ? 'visible' : 'hidden'"
        >
          @if (station(); as st) {
            @for (h of st.hotspots; track h.id) {
              <div
                class="absolute flex -translate-y-1/2 items-center gap-2"
                [class.flex-row-reverse]="h.x > 58"
                [class.-translate-x-full]="h.x > 58"
                [style.left.%]="h.x"
                [style.top.%]="h.y"
              >
                <button
                  type="button"
                  [id]="btnId(st.slug, h)"
                  class="hotspot pointer-events-auto shrink-0"
                  [style.--hs]="st.accent"
                  [attr.aria-expanded]="isOpen(active(), h)"
                  [attr.aria-controls]="cardId(st.slug, h)"
                  [attr.tabindex]="spotsVisible() ? null : -1"
                  (click)="toggle(active(), h)"
                >
                  <span aria-hidden="true" class="text-sm font-semibold leading-none" [style.color]="st.accent">{{
                    isOpen(active(), h) ? '-' : '+'
                  }}</span>
                  <span class="sr-only">{{ st.chapter }}: {{ h.label }}</span>
                </button>
                <span
                  aria-hidden="true"
                  class="lantern-glass pointer-events-none hidden whitespace-nowrap rounded-full px-3 py-1 text-[11px] text-cream/90 sm:block"
                  >{{ h.label }}</span
                >
              </div>
            }

            <p class="pointer-events-none absolute bottom-6 left-6 hidden max-w-[16rem] text-[10px] leading-relaxed text-cream/55 md:block">
            <span class="mono">Drag the room to look around</span>
            <span aria-hidden="true" class="mx-1 text-cream/30">&middot;</span>
            <span class="mono">Click a marker for detail</span>
          </p>

          @if (openOn(active()); as h) {
              <div
                class="pointer-events-auto absolute bottom-6 left-1/2 w-[min(92vw,26rem)] -translate-x-1/2 md:bottom-10 md:left-auto md:right-10 md:translate-x-0"
              >
                <app-hotspot-card
                  [label]="h.label"
                  [body]="h.body"
                  [accent]="st.accent"
                  [panelId]="cardId(st.slug, h)"
                  (closed)="open.set(null)"
                />
              </div>
            }
          }
        </div>
      }
    </section>
  `,
})
export class JourneyComponent implements AfterViewInit {
  protected stations = STATIONS;
  private panels = viewChildren<ElementRef<HTMLElement>>('panel');

  private compact = mediaSignal('(max-width: 1023px)');
  private reduced = mediaSignal('(prefers-reduced-motion: reduce)');
  protected cinematic = computed(() => !this.compact() && !this.reduced());

  protected active = signal(0);
  protected local = signal(0);
  protected engaged = signal(false);
  protected open = signal<Open | null>(null);

  protected station = computed(() => STATIONS[this.active()]);
  protected spotsVisible = computed(() => this.engaged() && this.local() > 0.16 && this.local() < 0.88);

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

  /**
   * The viewport midline is the playhead: whichever panel it sits inside is the
   * active station, and how far down that panel it sits is `local`.
   */
  private measure() {
    const panels = this.panels();
    if (!panels.length) return;
    if (!this.cinematic()) {
      this.engaged.set(false);
      return;
    }

    const mid = window.innerHeight * 0.5;
    const first = panels[0].nativeElement.getBoundingClientRect();
    const last = panels[panels.length - 1].nativeElement.getBoundingClientRect();
    this.engaged.set(first.top <= mid && last.bottom >= mid);

    let index = first.top > mid ? 0 : panels.length - 1;
    let progress = first.top > mid ? 0 : 1;
    for (let i = 0; i < panels.length; i++) {
      const r = panels[i].nativeElement.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        index = i;
        progress = (mid - r.top) / Math.max(r.height, 1);
        break;
      }
    }
    this.active.set(index);
    this.local.set(Math.min(1, Math.max(0, progress)));
  }

  protected btnId = (slug: string, h: Hotspot) => `hs-${slug}-${h.id}`;
  protected cardId = (slug: string, h: Hotspot) => `hs-${slug}-${h.id}-panel`;

  protected isOpen(station: number, h: Hotspot) {
    const o = this.open();
    return !!o && o.station === station && o.id === h.id;
  }

  /** The open hotspot of station `i`, if the open one belongs to it. */
  protected openOn(i: number): Hotspot | null {
    const o = this.open();
    if (!o || o.station !== i) return null;
    return STATIONS[i].hotspots.find((h) => h.id === o.id) ?? null;
  }

  protected toggle(station: number, h: Hotspot) {
    this.open.set(this.isOpen(station, h) ? null : { station, id: h.id });
  }

  /** Beats, bridge and CTA stagger in with progress, and are plain text otherwise. */
  protected beatOn(i: number, beat: number) {
    return this.stepOn(i, 0.08 + beat * 0.16);
  }

  protected stepOn(i: number, at: number) {
    if (!this.cinematic() || !this.engaged() || i !== this.active()) return true;
    return this.local() >= at;
  }

  protected fade(i: number) {
    if (!this.cinematic() || !this.engaged() || i !== this.active()) return 1;
    const l = this.local();
    if (l < 0.05) return 0.25 + (l / 0.05) * 0.75;
    if (l > 0.84) return Math.max(0.12, 1 - ((l - 0.84) / 0.16) * 0.88);
    return 1;
  }

  /** Accent wash, used only by a room that has no photograph of its own. */
  protected wash = (accent: string) =>
    `radial-gradient(60% 55% at 28% 24%, ${accent}30, transparent 70%),` +
    ' radial-gradient(85% 85% at 78% 88%, #141b34, #0b1020)';
}
