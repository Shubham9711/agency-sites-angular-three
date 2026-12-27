import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrchardComponent } from './orchard.component';
import { KickerComponent } from './kicker.component';
import { PlateComponent } from './plate.component';
import { RevealDirective } from './reveal.directive';
import { HeadingLine, SplitHeadingComponent } from './split-heading.component';
import { Service, SERVICES } from '../data/services';
import { STATIONS } from '../data/story';

/**
 * One pillar in full. Every field of the record is on the page; the metrics
 * block renders only entries the data marks as released, so nothing here can
 * turn into a number nobody can check.
 */
@Component({
  selector: 'app-service-body',
  standalone: true,
  imports: [RouterLink, OrchardComponent, KickerComponent, PlateComponent, RevealDirective, SplitHeadingComponent],
  template: `
    <article>
      <!-- 01 HERO ------------------------------------------------------------ -->
      <section aria-labelledby="svc-title" class="relative overflow-hidden">
        <div aria-hidden="true" class="absolute inset-0">
          <div class="vignette grain absolute inset-0">
            <app-orchard [station]="stationIndex()" [local]="0.45" />
          </div>
          <div class="absolute inset-0 bg-gradient-to-r from-night via-night/70 to-night/15"></div>
        </div>

        <div class="relative mx-auto flex min-h-[78svh] max-w-[1400px] flex-col justify-center px-6 py-24 md:px-10">
          <div class="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <div class="flex flex-wrap items-center gap-4">
                <app-kicker [n]="s().index" [label]="s().kicker" [color]="s().accent" />
                @if (s().isNew) {
                  <span class="mono rounded-full border px-3 py-1 text-[9px]" [style.borderColor]="s().accent"
                    >New</span
                  >
                }
              </div>

              <app-split-heading
                class="mt-8 max-w-[52rem]"
                [level]="1"
                headingId="svc-title"
                [accent]="s().accent"
                cls="font-serif text-[clamp(2.4rem,6vw,5rem)] font-normal leading-[0.98] tracking-[-0.025em] text-cream"
                [lines]="titleLines()"
              />

              <p class="measure mt-8 text-lg leading-relaxed text-cream/75">{{ s().standfirst }}</p>

              @if (station(); as st) {
                <p class="mono mt-6 text-[10px] text-cream/45">
                  Room {{ st.n }} of seven &middot; {{ st.chapter }}
                </p>
              }

              <p class="mt-10">
                <a
                  [routerLink]="['/']"
                  fragment="contact"
                  class="mono group inline-flex items-center gap-3 rounded-full bg-glow px-7 py-4 text-[11px] font-semibold text-night transition hover:bg-cream"
                >
                  {{ s().heroCta }}
                  <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
                </a>
              </p>
            </div>

            <!-- The room itself. On the no-WebGL path this is the only visual. -->
            @if (plate(); as img) {
              <app-plate
                class="relative aspect-[3/2] w-full"
                [image]="img"
                [accent]="s().accent"
                [n]="station()?.n ?? ''"
              />
            }
          </div>
        </div>
      </section>

      <!-- 02 AT A GLANCE ------------------------------------------------------ -->
      <section aria-labelledby="svc-glance" class="border-t hairline bg-night-2/40">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-20">
          <h2 id="svc-glance" class="mono text-[10px] text-cream/45">{{ s().label }}</h2>
          <div class="mt-8 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p class="measure font-serif text-2xl leading-snug text-cream">{{ s().cardBody }}</p>
              <ul class="mt-7 flex flex-wrap gap-2">
                @for (b of s().cardBullets; track b) {
                  <li class="rounded-full border hairline px-4 py-2 text-[13px] text-cream/75">{{ b }}</li>
                }
              </ul>
            </div>
            <dl class="grid gap-px self-start overflow-hidden rounded-2xl border hairline">
              <div class="bg-night/50 p-6">
                <dt class="mono text-[9px] text-cream/45">Engagement</dt>
                <dd class="m-0 mt-2 font-serif text-xl leading-snug text-cream">{{ s().engagement }}</dd>
              </div>
              <div class="bg-night/50 p-6">
                <dt class="mono text-[9px] text-cream/45">Starting shape</dt>
                <dd class="m-0 mt-2 font-serif text-xl leading-snug text-cream">{{ s().startingShape }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <!-- 03 WHAT THIS IS ----------------------------------------------------- -->
      <section aria-labelledby="svc-about" class="border-t hairline">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
          <div class="grid gap-10 lg:grid-cols-[0.6fr_1.4fr]">
            <h2 id="svc-about" class="mono text-[10px] text-cream/45 lg:sticky lg:top-28 lg:self-start">
              What this is
            </h2>
            <p appReveal class="measure text-lg leading-relaxed text-cream/80">{{ s().description }}</p>
          </div>
        </div>
      </section>

      <!-- 04 OFFERINGS -------------------------------------------------------- -->
      <section aria-labelledby="svc-offer" class="border-t hairline bg-night-2/40">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
          <app-split-heading
            headingId="svc-offer"
            [accent]="s().accent"
            cls="font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-normal leading-[1.02] tracking-[-0.02em] text-cream"
            [lines]="offerLines()"
          />
          <p [appReveal]="0.1" class="measure mt-6 text-[15px] leading-relaxed text-cream/70 md:text-base">
            {{ s().offeringsBody }}
          </p>

          <ul class="mt-12 grid gap-px overflow-hidden rounded-2xl border hairline sm:grid-cols-2 lg:grid-cols-3">
            @for (d of s().deliverables; track d; let i = $index) {
              <li class="flex items-baseline gap-4 bg-night/50 p-6 text-[15px] leading-relaxed text-cream/80">
                <span class="mono text-[9px] text-cream/35">{{ pad(i) }}</span>
                {{ d }}
              </li>
            }
          </ul>
        </div>
      </section>

      <!-- 05 PLAYBOOK --------------------------------------------------------- -->
      <section aria-labelledby="svc-play" class="border-t hairline">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
          <p class="mono text-[10px]" [style.color]="s().accent">{{ s().playbookLabel }}</p>
          <h2
            id="svc-play"
            class="mt-6 max-w-[48rem] font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-normal leading-[1.02] tracking-[-0.02em] text-cream"
          >
            {{ s().playbookTitleA
            }}<em class="italic" [style.color]="s().accent">{{ s().playbookTitleEm }}</em>&ngsp;{{
              s().playbookTitleB
            }}
          </h2>
          <p [appReveal]="0.1" class="measure mt-6 text-[15px] leading-relaxed text-cream/70 md:text-base">
            {{ s().playbookBody }}
          </p>

          <ol class="mt-12 grid gap-6 lg:grid-cols-3">
            @for (st of s().steps; track st.tag; let i = $index) {
              <li [appReveal]="0.08 * i" class="lantern-glass rounded-2xl p-7">
                <p class="mono text-[9px]" [style.color]="s().accent">{{ st.tag }}</p>
                <h3 class="mt-5 text-xl font-medium tracking-[-0.01em] text-cream">{{ st.title }}</h3>
                <p class="mt-3 text-[15px] leading-relaxed text-cream/70">{{ st.body }}</p>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- 06 AUDIENCE AND GOALS ----------------------------------------------- -->
      <section aria-labelledby="svc-aud" class="border-t hairline bg-night-2/40">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
          <div class="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 id="svc-aud" class="font-serif text-3xl leading-tight text-cream md:text-4xl">
                {{ s().audienceTitle }}
              </h2>
              <p class="measure mt-6 text-[15px] leading-relaxed text-cream/75 md:text-base">
                {{ s().audienceBody }}
              </p>
            </div>
            <div>
              <h3 class="mono text-[10px] text-cream/45">What you should end up with</h3>
              <ul class="mt-6">
                @for (g of s().goals; track g; let i = $index) {
                  <li
                    [appReveal]="0.05 * i"
                    class="flex items-baseline gap-4 border-b hairline py-4 text-[15px] text-cream/80"
                  >
                    <span aria-hidden="true" class="h-1.5 w-1.5 shrink-0 rounded-full" [style.background]="s().accent"></span>
                    {{ g }}
                  </li>
                }
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- 07 METRICS ---------------------------------------------------------- -->
      <section aria-labelledby="svc-metrics" class="border-t hairline">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-20">
          <h2 id="svc-metrics" class="mono text-[10px] text-cream/45">Measured outcomes</h2>

          @if (shownMetrics().length) {
            <dl class="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              @for (m of shownMetrics(); track m.label) {
                <div class="flex flex-col-reverse border-t hairline pt-5">
                  <dt class="mono mt-3 text-[9px] leading-relaxed text-cream/50">{{ m.label }}</dt>
                  <dd class="figure m-0 text-5xl text-cream">{{ m.value }}</dd>
                </div>
              }
            </dl>
          } @else {
            <!-- METRICS PLACEHOLDER ------------------------------------------
                 Every entry in this service's 'metrics' array is still flagged
                 'pending: true'. Replace a pending entry in
                 src/app/data/services.ts with a real, client-approved value and
                 it renders above automatically. Never fill this slot with an
                 illustrative or rounded-up number.
            -->
            <p class="measure mt-6 text-[15px] leading-relaxed text-cream/70">
              Nothing published yet. The work behind this pillar was delivered under confidentiality, so there is no
              figure here we are free to show. Ask on a call and we will walk you through comparable engagements in
              detail.
            </p>
          }
        </div>
      </section>

      <!-- 08 FAQS ------------------------------------------------------------- -->
      <section aria-labelledby="svc-faq" class="border-t hairline bg-night-2/40">
        <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
          <h2 id="svc-faq" class="mono text-[10px] text-cream/45">Questions</h2>
          <dl class="mt-8 border-t hairline">
            @for (f of s().faqs; track f.q; let i = $index) {
              <div class="border-b hairline">
                <dt>
                  <button
                    type="button"
                    [id]="'sf-btn-' + i"
                    [attr.aria-expanded]="open() === i"
                    [attr.aria-controls]="'sf-panel-' + i"
                    (click)="toggle(i)"
                    class="flex w-full items-start justify-between gap-6 py-6 text-left text-cream transition-colors hover:text-glow"
                  >
                    <span class="flex items-baseline gap-5">
                      <span class="mono text-[9px] text-cream/35">{{ pad(i) }}</span>
                      <span class="text-lg font-medium tracking-[-0.01em] md:text-xl">{{ f.q }}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      class="mt-1 shrink-0 text-2xl leading-none transition-transform duration-300"
                      [style.color]="s().accent"
                      [style.transform]="open() === i ? 'rotate(45deg)' : null"
                      >+</span
                    >
                  </button>
                </dt>
                @if (open() === i) {
                  <dd [id]="'sf-panel-' + i" class="m-0 pb-7 md:pl-12">
                    <p class="measure text-[15px] leading-relaxed text-cream/70">{{ f.a }}</p>
                  </dd>
                }
              </div>
            }
          </dl>
        </div>
      </section>

      <!-- 09 CLOSE ------------------------------------------------------------ -->
      <section aria-labelledby="svc-cta" class="relative overflow-hidden border-t hairline">
        <div
          aria-hidden="true"
          class="grain absolute inset-0"
          [style.background]="wash(s().accent)"
        ></div>
        <div class="relative mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-28">
          <app-split-heading
            headingId="svc-cta"
            [accent]="s().accent"
            cls="max-w-[46rem] font-serif text-[clamp(2.2rem,5vw,4rem)] font-normal leading-[1] tracking-[-0.02em] text-cream"
            [lines]="ctaLines()"
          />
          <p [appReveal]="0.1" class="measure mt-7 text-lg leading-relaxed text-cream/75">{{ s().ctaBody }}</p>
          <p class="mt-10 flex flex-wrap gap-4">
            <a
              [routerLink]="['/']"
              fragment="contact"
              class="mono group inline-flex items-center gap-3 rounded-full bg-glow px-7 py-4 text-[11px] font-semibold text-night transition hover:bg-cream"
            >
              {{ s().heroCta }}
              <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
            </a>
            <a
              [routerLink]="['/']"
              fragment="services"
              class="mono inline-flex items-center gap-3 rounded-full border hairline px-7 py-4 text-[11px] text-cream transition hover:border-cream"
              >Back to the seven rooms</a
            >
          </p>
          <p class="mono mt-16 border-t hairline pt-6 text-[9px] leading-relaxed text-cream/40">{{ s().footnote }}</p>
        </div>
      </section>

      <!-- 10 NEXT PILLAR ------------------------------------------------------ -->
      <nav aria-label="Next pillar" class="border-t hairline">
        <div class="mx-auto max-w-[1400px] px-6 py-12 md:px-10">
          <a [routerLink]="['/services', next().slug]" class="group flex flex-wrap items-end justify-between gap-6">
            <span>
              <span class="mono text-[9px] text-cream/40">Next pillar &middot; {{ next().index }}</span>
              <span class="mt-3 block font-serif text-3xl leading-tight text-cream md:text-4xl">{{
                next().cardTitle
              }}</span>
            </span>
            <span class="mono inline-flex items-center gap-3 text-[10px]" [style.color]="next().accent">
              {{ next().cardLink }}
              <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
            </span>
          </a>
        </div>
      </nav>
    </article>
  `,
})
export class ServiceBodyComponent {
  service = input.required<Service>();
  protected s = this.service;

  protected station = computed(() => STATIONS.find((st) => st.slug === this.s().slug) ?? null);
  /** Index into STATIONS, which the room canvas uses to pick this pillar's scene. */
  protected stationIndex = computed(() => Math.max(0, STATIONS.findIndex((st) => st.slug === this.s().slug)));
  /** The verified photograph of this room, if one was sourced for it. */
  protected plate = computed(() => this.station()?.image ?? null);

  protected titleLines = computed<HeadingLine[]>(() => [
    { text: this.s().titleA },
    { text: this.s().titleB, em: true },
  ]);
  protected offerLines = computed<HeadingLine[]>(() => [
    { text: this.s().offeringsTitleA },
    { text: this.s().offeringsTitleB, em: true },
  ]);
  protected ctaLines = computed<HeadingLine[]>(() => [
    { text: this.s().ctaTitleA },
    { text: this.s().ctaTitleB, em: true },
  ]);

  protected shownMetrics = computed(() => this.s().metrics.filter((m) => !m.pending));

  /** The following pillar in SERVICES order, wrapping back to the first. */
  protected next = computed(() => {
    const i = SERVICES.findIndex((x) => x.slug === this.s().slug);
    return SERVICES[(i + 1) % SERVICES.length];
  });

  protected open = signal(0);
  protected toggle = (i: number) => this.open.set(this.open() === i ? -1 : i);
  protected pad = (i: number) => String(i + 1).padStart(2, '0');

  protected wash = (accent: string) =>
    `radial-gradient(55% 60% at 12% 110%, ${accent}2b, transparent 70%),` +
    ' radial-gradient(70% 70% at 88% 0%, rgba(255,176,32,0.12), transparent 70%)';
}
