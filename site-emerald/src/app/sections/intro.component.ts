import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KickerComponent } from '../ui/kicker.component';
import { RevealDirective } from '../ui/reveal.directive';
import { HeadingLine, SplitHeadingComponent } from '../ui/split-heading.component';
import { JOURNEY_INTRO, STATIONS } from '../data/story';
import { REGIONS, STATS, TAGLINE } from '../data/site';

/**
 * The opening screen, and the only page-level heading on this route.
 *
 * Set as a masthead rather than as a hero: a twelve-column grid with the
 * display type in the left seven and a ledger of facts dropped down the right,
 * then a full-bleed index of the seven rooms photographed at their own 3:2.
 */
@Component({
  selector: 'app-intro',
  standalone: true,
  imports: [RouterLink, KickerComponent, RevealDirective, SplitHeadingComponent],
  template: `
    <section id="intro" aria-labelledby="intro-title" class="relative overflow-hidden">
      <div aria-hidden="true" class="lamp-pool vignette grain absolute inset-0"></div>

      <div class="relative mx-auto max-w-[1560px] px-6 pb-16 pt-16 md:px-12 md:pb-20 md:pt-24">
        <div class="grid gap-x-12 gap-y-12 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <app-kicker n="00" [label]="intro.kicker" [color]="brass" />

            <app-split-heading
              class="mt-10 block"
              [level]="1"
              headingId="intro-title"
              [accent]="lantern"
              cls="display text-[clamp(2.75rem,7.6vw,6.25rem)] text-cream"
              [lines]="lines()"
            />

            <p class="measure mt-9 text-[1.0625rem] leading-[1.75] text-cream/70 md:text-lg">
              {{ intro.body }}
            </p>

            <p class="mt-10 flex items-center gap-4 text-cream/50">
              <span class="label text-[9px]">{{ intro.hint }}</span>
              <span aria-hidden="true" class="rule w-24"></span>
              <span
                aria-hidden="true"
                class="block animate-[drift_2.2s_ease-in-out_infinite_alternate] text-sm text-glow"
                >&darr;</span
              >
            </p>
          </div>

          <!-- The ledger: dropped a line below the masthead, ruled, numeric. -->
          <div class="lg:col-span-4 lg:col-start-9 lg:pt-28">
            <p class="font-serif text-[1.75rem] italic leading-[1.2] text-cream/90 md:text-[2rem]">
              {{ tagline }}.
            </p>
            <dl class="mt-10 border-t hairline">
              @for (s of stats; track s.label) {
                <div class="flex items-baseline justify-between gap-6 border-b hairline py-5">
                  <dt class="label max-w-[16ch] text-[9px] leading-relaxed text-cream/50">{{ s.label }}</dt>
                  <dd class="figure m-0 shrink-0 text-[2.5rem] leading-none text-cream">
                    {{ s.value }}{{ s.suffix }}
                  </dd>
                </div>
              }
            </dl>
          </div>
        </div>
      </div>

      <!-- The seven rooms as a full-bleed index: the hero's second image, and
           also navigation. Each plate keeps its own ratio, so none is cut. -->
      <nav [appReveal]="0.12" aria-label="The seven rooms" class="relative border-t hairline">
        <div class="mx-auto max-w-[1560px] px-6 py-12 md:px-12 md:py-16">
          <div class="flex items-end justify-between gap-6">
            <h2 class="label text-[10px] text-cream/45">The floor</h2>
            <p class="label text-[8px] text-cream/30">Photography via Pexels, credited at each room</p>
          </div>

          <ul class="mt-8 grid grid-cols-1 gap-px bg-cream/8 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            @for (st of rooms; track st.slug) {
              <li class="bg-night">
                <a
                  [routerLink]="['/services', st.slug]"
                  class="group relative block overflow-hidden transition duration-500"
                >
                  <span class="relative block w-full" [style.aspectRatio]="st.ratio">
                    @if (st.thumb) {
                      <img
                        [src]="st.thumb"
                        [alt]="st.alt"
                        [attr.width]="st.w"
                        [attr.height]="st.h"
                        loading="lazy"
                        decoding="async"
                        class="absolute inset-0 h-full w-full object-cover object-center transition duration-700 group-hover:scale-[1.04]"
                        style="filter: saturate(0.5) contrast(1.12) brightness(0.6) sepia(0.28)"
                      />
                    }
                    <span
                      aria-hidden="true"
                      class="absolute inset-0"
                      style="background: linear-gradient(176deg, rgba(3,11,9,0.1), rgba(3,11,9,0.93) 76%)"
                    ></span>
                    <span
                      aria-hidden="true"
                      class="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      [style.background]="
                        'radial-gradient(70% 60% at 50% 10%, ' + st.accent + '33, transparent 72%)'
                      "
                    ></span>
                    <span class="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4">
                      <span class="marginal text-[1.6rem]" [style.color]="st.accent">{{ st.n }}</span>
                      <span class="font-serif text-[1.0625rem] leading-tight text-cream">{{ st.chapter }}</span>
                      <span class="label text-[7px] leading-tight text-cream/55">{{ st.pillar }}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      class="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                      [style.background]="st.accent"
                    ></span>
                  </span>
                </a>
              </li>
            }
          </ul>
        </div>
      </nav>

      <div [appReveal]="0.18" class="border-t hairline">
        <div
          class="mx-auto flex max-w-[1560px] flex-wrap items-center gap-x-10 gap-y-4 px-6 py-8 md:px-12"
        >
          <h2 class="label shrink-0 text-[10px] text-cream/45">Delivering across</h2>
          <span aria-hidden="true" class="rule hidden w-16 sm:block"></span>
          <ul class="flex flex-wrap items-center gap-x-8 gap-y-2">
            @for (r of regions; track r) {
              <li class="font-serif text-xl text-cream/75">{{ r }}</li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class IntroComponent {
  protected intro = JOURNEY_INTRO;
  protected stats = STATS;
  protected regions = REGIONS;
  protected tagline = TAGLINE;
  protected brass = '#c8a469';
  protected lantern = '#f0b860';

  /**
   * Index thumbnails ask Pexels for a smaller render, and carry the intrinsic
   * ratio of the file so the grid cell is shaped to the photograph instead of
   * the photograph being cut to the cell.
   */
  protected rooms = STATIONS.map((st) => ({
    slug: st.slug,
    n: st.n,
    chapter: st.chapter,
    pillar: st.pillar,
    accent: st.accent,
    thumb: st.image ? st.image.src.replace('w=1200', 'w=600') : null,
    alt: st.image ? st.image.alt : '',
    w: st.image ? st.image.w : 1200,
    h: st.image ? st.image.h : 800,
    ratio: st.image ? `${st.image.w} / ${st.image.h}` : '3 / 2',
  }));

  /**
   * The intro line, broken at its own sentence (or comma) so the copy stays in
   * the data and the second half carries the serif accent.
   */
  protected lines = computed<HeadingLine[]>(() => {
    const line = JOURNEY_INTRO.line;
    const dot = line.indexOf('. ');
    if (dot > 0) {
      return [{ text: line.slice(0, dot + 1) }, { text: line.slice(dot + 2), em: true }];
    }
    const parts = line.split(/,\s+/);
    const tail = parts.pop() ?? line;
    if (!parts.length) return [{ text: tail }];
    return [{ text: parts.join(', ') + ',' }, { text: tail, em: true }];
  });
}
