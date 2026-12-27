import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KickerComponent } from '../ui/kicker.component';
import { RevealDirective } from '../ui/reveal.directive';
import { HeadingLine, SplitHeadingComponent } from '../ui/split-heading.component';
import { JOURNEY_INTRO, STATIONS } from '../data/story';
import { REGIONS, STATS, TAGLINE } from '../data/site';

/** The opening screen, and the only page-level heading on this route. */
@Component({
  selector: 'app-intro',
  standalone: true,
  imports: [RouterLink, KickerComponent, RevealDirective, SplitHeadingComponent],
  template: `
    <section id="intro" aria-labelledby="intro-title" class="relative overflow-hidden">
      <div
        aria-hidden="true"
        class="vignette grain absolute inset-0"
        style="background: radial-gradient(70% 60% at 50% 110%, rgba(108,92,255,0.24), transparent 70%), radial-gradient(50% 45% at 85% 10%, rgba(255,176,32,0.14), transparent 70%)"
      ></div>

      <div class="relative mx-auto max-w-[1400px] px-6 pb-20 pt-28 md:px-10 md:pb-24 md:pt-32">
        <div class="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <app-kicker n="00" [label]="intro.kicker" [color]="glow" />

            <app-split-heading
              class="mt-8"
              [level]="1"
              headingId="intro-title"
              [accent]="lantern"
              cls="font-serif text-[clamp(2.4rem,6.4vw,5.2rem)] font-normal leading-[0.97] tracking-[-0.025em] text-cream"
              [lines]="lines()"
            />

            <p class="measure mt-7 text-lg leading-relaxed text-cream/70">{{ intro.body }}</p>
          </div>

          <div class="flex flex-col gap-6 lg:pb-3">
            <p class="mono flex items-center gap-3 text-[10px] text-cream/55">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full border hairline" aria-hidden="true">
                <span class="block animate-[drift_2.2s_ease-in-out_infinite_alternate] text-sm text-glow">&darr;</span>
              </span>
              {{ intro.hint }}
            </p>
            <p class="font-serif text-2xl italic leading-snug text-cream/85">{{ tagline }}.</p>
            <dl class="grid grid-cols-2 gap-x-8 gap-y-6 border-t hairline pt-6">
              @for (s of stats; track s.label) {
                <div>
                  <dt class="sr-only">{{ s.label }}</dt>
                  <dd class="m-0">
                    <span class="figure block text-4xl text-cream">{{ s.value }}{{ s.suffix }}</span>
                    <span class="mono mt-2 block text-[9px] leading-relaxed text-cream/50">{{ s.label }}</span>
                  </dd>
                </div>
              }
            </dl>
          </div>
        </div>

        <!-- The seven rooms as an index: the hero's visual, and also navigation. -->
        <nav [appReveal]="0.15" aria-label="The seven rooms" class="mt-16 md:mt-20">
          <h2 class="mono text-[10px] text-cream/45">The floor</h2>
          <ul class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            @for (st of rooms; track st.slug) {
              <li>
                <a
                  [routerLink]="['/services', st.slug]"
                  class="group relative block overflow-hidden rounded-xl border hairline transition duration-500 hover:-translate-y-1"
                  [style.--a]="st.accent"
                >
                  <span class="relative block aspect-[4/3] w-full">
                    @if (st.thumb) {
                      <img
                        [src]="st.thumb"
                        [alt]="st.alt"
                        width="480"
                        height="360"
                        loading="lazy"
                        decoding="async"
                        class="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                        style="filter: grayscale(1) contrast(1.06) brightness(0.72)"
                      />
                    }
                    <span
                      aria-hidden="true"
                      class="absolute inset-0"
                      style="background: linear-gradient(170deg, color-mix(in srgb, var(--a) 42%, transparent), rgba(11,16,32,0.92) 72%)"
                    ></span>
                    <span class="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3">
                      <span class="mono text-[9px]" [style.color]="st.accent">{{ st.n }}</span>
                      <span class="text-[13px] font-medium leading-tight text-cream">{{ st.chapter }}</span>
                      <span class="mono text-[8px] leading-tight text-cream/55">{{ st.pillar }}</span>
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
          <p class="mono mt-4 text-[8px] text-cream/35">Room photography via Pexels; credited in full at each room.</p>
        </nav>

        <div [appReveal]="0.2" class="mt-16">
          <h2 class="mono text-[10px] text-cream/45">Delivering across</h2>
          <ul class="mt-5 flex flex-wrap gap-2">
            @for (r of regions; track r) {
              <li class="rounded-full border hairline px-4 py-2 text-[13px] text-cream/75">{{ r }}</li>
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
  protected glow = '#6c5cff';
  protected lantern = '#ffb020';

  /** Thumbnails ask Pexels for a small render, so seven of them stay cheap. */
  protected rooms = STATIONS.map((st) => ({
    slug: st.slug,
    n: st.n,
    chapter: st.chapter,
    pillar: st.pillar,
    accent: st.accent,
    thumb: st.image ? st.image.src.replace('w=1200', 'w=480') : null,
    alt: st.image ? st.image.alt : '',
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
