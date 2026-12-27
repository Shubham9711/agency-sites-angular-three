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
import { RoomCanvasComponent } from '../ui/room-canvas.component';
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
 * The rooms alternate sides - odd-numbered rooms set their copy left and their
 * photograph right, even-numbered the other way about - so the spread reads as
 * a magazine rather than as seven identical slides.
 *
 * The copy lives in normal document flow, so every word is present and in
 * order with the canvas missing, broken or switched off. Below `lg`, or with
 * reduced motion asked for, the pinned stage is dropped entirely and the seven
 * panels become seven ordinary stacked sections - and there a full-bleed
 * photograph of the room, not the canvas, carries the visual.
 */
@Component({
  selector: 'app-journey',
  standalone: true,
  imports: [RouterLink, RoomCanvasComponent, HotspotCardComponent, PlateComponent, SplitHeadingComponent],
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
            <app-room-canvas [station]="active()" [local]="local()" [paused]="!engaged()" />
          </div>
        </div>
      }

      <div class="relative z-20">
        @for (st of stations; track st.slug; let i = $index) {
          <article
            #panel
            [id]="'station-' + st.slug"
            [attr.aria-labelledby]="'st-' + st.slug"
            [class]="cinematic() ? 'relative min-h-[190svh]' : 'relative border-t-2 border-glow/25'"
          >
            <div
              [class]="
                cinematic()
                  ? 'sticky top-0 flex h-[100svh] items-center overflow-hidden'
                  : 'pb-20 pt-0 md:pb-28'
              "
            >
              @if (cinematic()) {
                <div
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0"
                  [style.background]="scrim(i)"
                ></div>

                <!-- The photograph of the room, beside the model rather than
                     over it. It starts below the sticky header, never under
                     it, and keeps the file's own 3:2 or 16:9. -->
                @if (st.image; as img) {
                  <div
                    class="pointer-events-none absolute top-32 z-10 w-[clamp(15rem,24vw,24rem)] transition-opacity duration-700"
                    [class]="left(i) ? 'right-8 xl:right-16' : 'left-8 xl:left-16'"
                    [style.opacity]="stepOn(i, 0.2) ? 1 : 0"
                  >
                    <app-plate [image]="img" [accent]="st.accent" [n]="st.n" />
                  </div>
                }
              }

              <!-- No WebGL here: a full-bleed photograph of the room is the visual. -->
              @if (!cinematic()) {
                <div class="relative">
                  @if (st.image; as img) {
                    <app-plate class="block w-full" [image]="img" [accent]="st.accent" [n]="st.n" />
                  } @else {
                    <div
                      aria-hidden="true"
                      class="vignette grain relative aspect-[3/2] w-full overflow-hidden"
                      [style.background]="wash(st.accent)"
                    >
                      <span class="marginal absolute bottom-4 left-5 text-5xl text-cream/15">{{ st.n }}</span>
                    </div>
                  }
                  <div class="absolute inset-0">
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
                          class="hotspot shrink-0"
                          [style.--hs]="st.accent"
                          [attr.aria-expanded]="isOpen(i, h)"
                          [attr.aria-controls]="cardId(st.slug, h)"
                          (click)="toggle(i, h)"
                        >
                          <span aria-hidden="true" class="text-sm font-semibold leading-none" [style.color]="st.accent">{{
                            isOpen(i, h) ? '-' : '+'
                          }}</span>
                          <span class="sr-only">{{ st.chapter }}: {{ h.label }}</span>
                        </button>
                        <span
                          aria-hidden="true"
                          class="lantern-glass whitespace-nowrap px-3 py-1 text-[11px] text-cream/90"
                          >{{ h.label }}</span
                        >
                      </div>
                    }
                  </div>
                </div>

                <p class="label mx-auto mt-4 max-w-[1560px] px-6 text-[8px] text-cream/40 md:px-12">
                  Tap a marker for detail
                </p>

                @if (openOn(i); as h) {
                  <div class="mx-auto mt-6 max-w-[1560px] px-6 md:px-12">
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
                class="relative mx-auto w-full max-w-[1560px] px-6 md:px-12"
                [class.mt-12]="!cinematic()"
              >
                <div
                  class="transition-opacity duration-500"
                  [class]="column(i)"
                  [style.opacity]="fade(i)"
                >
                  <div class="flex items-baseline gap-5">
                    <span aria-hidden="true" class="marginal text-[3.25rem] opacity-70" [style.color]="st.accent">{{
                      st.n
                    }}</span>
                    <span class="label text-[9px] text-cream/55">{{ st.pillar }}</span>
                  </div>
                  <div aria-hidden="true" class="rule-heavy mt-4"></div>

                  <app-split-heading
                    class="mt-7 block"
                    [level]="3"
                    [headingId]="'st-' + st.slug"
                    [accent]="st.accent"
                    cls="display text-[clamp(2.6rem,6.2vw,5.25rem)] text-cream"
                    [lines]="[{ text: st.chapter }]"
                  />

                  <p class="measure-tight mt-7 font-serif text-[1.4rem] italic leading-[1.25] text-cream/85 md:text-[1.7rem]">
                    {{ st.line }}
                  </p>

                  <ul class="mt-9 border-t hairline">
                    @for (b of st.beats; track b; let bi = $index) {
                      <li
                        class="measure border-b hairline py-4 text-[15px] leading-[1.7] text-cream/70 transition-all duration-700"
                        [style.opacity]="beatOn(i, bi) ? 1 : 0"
                        [style.transform]="beatOn(i, bi) ? null : 'translateY(14px)'"
                      >
                        {{ b }}
                      </li>
                    }
                  </ul>

                  <p
                    class="measure mt-8 border-l-2 pl-6 text-[15px] leading-[1.7] text-cream/85 transition-all duration-700 md:text-base"
                    [style.borderColor]="st.accent"
                    [style.opacity]="stepOn(i, 0.46) ? 1 : 0"
                    [style.transform]="stepOn(i, 0.46) ? null : 'translateY(14px)'"
                  >
                    {{ st.bridge }}
                  </p>

                  <p
                    class="mt-9 transition-all duration-700"
                    [style.opacity]="stepOn(i, 0.58) ? 1 : 0"
                    [style.transform]="stepOn(i, 0.58) ? null : 'translateY(14px)'"
                  >
                    <a
                      [routerLink]="['/services', st.slug]"
                      class="label group inline-flex items-center gap-4 border px-7 py-4 text-[9px] text-cream transition hover:bg-cream hover:text-night"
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
                  class="lantern-glass pointer-events-none hidden whitespace-nowrap px-3 py-1 text-[11px] text-cream/90 sm:block"
                  >{{ h.label }}</span
                >
              </div>
            }

            <p
              class="pointer-events-none absolute bottom-7 left-7 hidden max-w-[18rem] items-center gap-3 text-cream/55 md:flex"
            >
              <span class="label text-[8px]">Drag the room to look around</span>
              <span aria-hidden="true" class="rule w-10"></span>
              <span class="label text-[8px]">Click a marker</span>
            </p>

            @if (openOn(active()); as h) {
              <div
                class="pointer-events-auto absolute bottom-7 left-1/2 w-[min(92vw,27rem)] -translate-x-1/2 md:bottom-12 md:left-auto md:right-12 md:translate-x-0"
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

  /** Rooms alternate: 01 sets its copy left, 02 right, and so on down the floor. */
  protected left = (i: number) => i % 2 === 0;

  protected column(i: number) {
    if (!this.cinematic()) return 'max-w-[62rem]';
    return this.left(i) ? 'max-w-[38rem]' : 'ml-auto max-w-[38rem]';
  }

  /** The scrim that keeps copy readable, thrown from whichever side it sits on. */
  protected scrim(i: number) {
    const dir = this.left(i) ? 'to right' : 'to left';
    return `linear-gradient(${dir}, #06110e 0%, rgba(6,17,14,0.88) 42%, rgba(6,17,14,0) 78%)`;
  }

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
    ' radial-gradient(85% 85% at 78% 88%, #0c1f19, #06110e)';
}
