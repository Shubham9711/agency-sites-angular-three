import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RoomCanvasComponent } from './room-canvas.component';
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
 *
 * Laid out as a printed feature: a masthead over the room, a full-bleed plate
 * under it, then ruled twelve-column spreads with the section label set in the
 * left margin.
 */
@Component({
  selector: 'app-service-body',
  standalone: true,
  imports: [RouterLink, RoomCanvasComponent, KickerComponent, PlateComponent, RevealDirective, SplitHeadingComponent],
  template: `
    <article>
      <!-- 01 HERO ------------------------------------------------------------ -->
      <section aria-labelledby="svc-title" class="relative overflow-hidden">
        <div aria-hidden="true" class="absolute inset-0">
          <div class="vignette grain absolute inset-0">
            <app-room-canvas [station]="stationIndex()" [local]="0.45" />
          </div>
          <div
            class="absolute inset-0"
            style="background: linear-gradient(to right, #06110e 0%, rgba(6,17,14,0.8) 46%, rgba(6,17,14,0.2) 100%)"
          ></div>
        </div>

        <div class="relative mx-auto flex min-h-[72svh] max-w-[1560px] flex-col justify-center px-6 py-20 md:px-12 md:py-24">
          <div class="flex flex-wrap items-center gap-6">
            <app-kicker [n]="s().index" [label]="s().kicker" [color]="s().accent" />
            @if (s().isNew) {
              <span class="label border px-3 py-1.5 text-[8px]" [style.borderColor]="s().accent">New</span>
            }
          </div>

          <app-split-heading
            class="mt-10 block max-w-[20ch]"
            [level]="1"
            headingId="svc-title"
            [accent]="s().accent"
            cls="display text-[clamp(2.6rem,7vw,5.75rem)] text-cream"
            [lines]="titleLines()"
          />

          <p class="measure mt-9 text-[1.0625rem] leading-[1.75] text-cream/75 md:text-lg">{{ s().standfirst }}</p>

          @if (station(); as st) {
            <p class="label mt-7 text-[9px] text-cream/45">Room {{ st.n }} of seven &middot; {{ st.chapter }}</p>
          }

          <p class="mt-11">
            <a
              [routerLink]="['/']"
              fragment="contact"
              class="label group inline-flex items-center gap-4 bg-glow px-8 py-4 text-[10px] text-night transition hover:bg-lantern"
            >
              {{ s().heroCta }}
              <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
            </a>
          </p>
        </div>
      </section>

      <!-- The room itself, full bleed. On the no-WebGL path this is the visual. -->
      @if (plate(); as img) {
        <app-plate
          class="block w-full"
          [image]="img"
          [accent]="s().accent"
          [n]="station()?.n ?? ''"
          [eager]="true"
        />
      }

      <!-- 02 AT A GLANCE ------------------------------------------------------ -->
      <section aria-labelledby="svc-glance" class="border-t-2 border-glow/25 bg-night-2/35">
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-20">
          <div class="grid gap-x-12 gap-y-10 lg:grid-cols-12">
            <h2 id="svc-glance" class="label text-[10px] text-cream/45 lg:col-span-3">{{ s().label }}</h2>
            <div class="lg:col-span-5">
              <p class="measure font-serif text-[1.55rem] leading-[1.25] text-cream md:text-[1.9rem]">
                {{ s().cardBody }}
              </p>
              <ul class="mt-8 flex flex-wrap gap-x-7 gap-y-2.5">
                @for (b of s().cardBullets; track b) {
                  <li class="label border-b hairline pb-1 text-[8px] text-cream/70">{{ b }}</li>
                }
              </ul>
            </div>
            <dl class="self-start border-t hairline lg:col-span-3 lg:col-start-10">
              <div class="border-b hairline py-5">
                <dt class="label text-[9px] text-cream/45">Engagement</dt>
                <dd class="m-0 mt-2.5 font-serif text-[1.2rem] leading-snug text-cream">{{ s().engagement }}</dd>
              </div>
              <div class="border-b hairline py-5">
                <dt class="label text-[9px] text-cream/45">Starting shape</dt>
                <dd class="m-0 mt-2.5 font-serif text-[1.2rem] leading-snug text-cream">{{ s().startingShape }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <!-- 03 WHAT THIS IS ----------------------------------------------------- -->
      <section aria-labelledby="svc-about" class="border-t hairline">
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-24">
          <div class="grid gap-x-12 gap-y-6 lg:grid-cols-12">
            <h2 id="svc-about" class="label text-[10px] text-cream/45 lg:col-span-3 lg:sticky lg:top-32 lg:self-start">
              What this is
            </h2>
            <p appReveal class="measure text-[1.0625rem] leading-[1.8] text-cream/80 lg:col-span-8 lg:col-start-5">
              {{ s().description }}
            </p>
          </div>
        </div>
      </section>

      <!-- 04 OFFERINGS -------------------------------------------------------- -->
      <section aria-labelledby="svc-offer" class="border-t hairline bg-night-2/35">
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-24">
          <div class="grid gap-x-12 gap-y-6 lg:grid-cols-12">
            <app-split-heading
              class="block lg:col-span-6"
              headingId="svc-offer"
              [accent]="s().accent"
              cls="display text-[clamp(2.1rem,4.8vw,3.75rem)] text-cream"
              [lines]="offerLines()"
            />
            <p
              [appReveal]="0.1"
              class="measure text-[15px] leading-[1.75] text-cream/70 md:text-base lg:col-span-5 lg:col-start-8 lg:pt-3"
            >
              {{ s().offeringsBody }}
            </p>
          </div>

          <ul class="mt-14 grid gap-x-10 border-t hairline sm:grid-cols-2 lg:grid-cols-3">
            @for (d of s().deliverables; track d; let i = $index) {
              <li class="flex items-baseline gap-5 border-b hairline py-5 text-[15px] leading-[1.7] text-cream/80">
                <span class="label shrink-0 text-[8px] text-cream/35">{{ pad(i) }}</span>
                {{ d }}
              </li>
            }
          </ul>
        </div>
      </section>

      <!-- 05 PLAYBOOK --------------------------------------------------------- -->
      <section aria-labelledby="svc-play" class="border-t hairline">
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-24">
          <p class="label text-[10px]" [style.color]="s().accent">{{ s().playbookLabel }}</p>
          <div aria-hidden="true" class="rule-heavy mt-4"></div>
          <h2
            id="svc-play"
            class="display mt-9 max-w-[20ch] text-[clamp(2.1rem,4.8vw,3.75rem)] text-cream"
          >
            {{ s().playbookTitleA
            }}<em class="italic" [style.color]="s().accent">{{ s().playbookTitleEm }}</em>&ngsp;{{
              s().playbookTitleB
            }}
          </h2>
          <p [appReveal]="0.1" class="measure mt-7 text-[15px] leading-[1.75] text-cream/70 md:text-base">
            {{ s().playbookBody }}
          </p>

          <ol class="mt-14 grid gap-10 lg:grid-cols-3 lg:gap-0">
            @for (st of s().steps; track st.tag; let i = $index) {
              <li
                [appReveal]="0.08 * i"
                [class]="i === 0 ? 'lg:pr-10' : 'lg:border-l lg:border-cream/12 lg:px-10'"
              >
                <p class="label text-[9px]" [style.color]="s().accent">{{ st.tag }}</p>
                <h3 class="mt-5 font-serif text-[1.6rem] leading-tight text-cream">{{ st.title }}</h3>
                <p class="mt-4 text-[15px] leading-[1.7] text-cream/70">{{ st.body }}</p>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- 06 AUDIENCE AND GOALS ----------------------------------------------- -->
      <section aria-labelledby="svc-aud" class="border-t hairline bg-night-2/35">
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-24">
          <div class="grid gap-x-12 gap-y-12 lg:grid-cols-12">
            <div class="lg:col-span-5">
              <h2 id="svc-aud" class="display text-[clamp(1.9rem,4vw,3rem)] text-cream">
                {{ s().audienceTitle }}
              </h2>
              <p class="measure mt-7 text-[15px] leading-[1.75] text-cream/75 md:text-base">
                {{ s().audienceBody }}
              </p>
            </div>
            <div class="lg:col-span-6 lg:col-start-7">
              <h3 class="label text-[10px] text-cream/45">What you should end up with</h3>
              <ul class="mt-7 border-t hairline">
                @for (g of s().goals; track g; let i = $index) {
                  <li
                    [appReveal]="0.05 * i"
                    class="flex items-baseline gap-5 border-b hairline py-4 text-[15px] text-cream/80"
                  >
                    <span aria-hidden="true" class="h-1.5 w-1.5 shrink-0" [style.background]="s().accent"></span>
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
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-20">
          <h2 id="svc-metrics" class="label text-[10px] text-cream/45">Measured outcomes</h2>

          @if (shownMetrics().length) {
            <dl class="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              @for (m of shownMetrics(); track m.label) {
                <div class="flex flex-col-reverse border-t hairline pt-5">
                  <dt class="label mt-3 text-[8px] leading-relaxed text-cream/50">{{ m.label }}</dt>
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
            <p class="measure mt-7 text-[15px] leading-[1.75] text-cream/70">
              Nothing published yet. The work behind this pillar was delivered under confidentiality, so there is no
              figure here we are free to show. Ask on a call and we will walk you through comparable engagements in
              detail.
            </p>
          }
        </div>
      </section>

      <!-- 08 FAQS ------------------------------------------------------------- -->
      <section aria-labelledby="svc-faq" class="border-t hairline bg-night-2/35">
        <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-24">
          <h2 id="svc-faq" class="label text-[10px] text-cream/45">Questions</h2>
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
                    <span class="flex items-baseline gap-6">
                      <span class="label text-[8px] text-cream/35">{{ pad(i) }}</span>
                      <span class="font-serif text-[1.35rem] leading-tight md:text-[1.6rem]">{{ f.q }}</span>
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
                  <dd [id]="'sf-panel-' + i" class="m-0 pb-7 md:pl-14">
                    <p class="measure text-[15px] leading-[1.75] text-cream/70">{{ f.a }}</p>
                  </dd>
                }
              </div>
            }
          </dl>
        </div>
      </section>

      <!-- 09 CLOSE ------------------------------------------------------------ -->
      <section aria-labelledby="svc-cta" class="relative overflow-hidden border-t-2 border-glow/25">
        <div aria-hidden="true" class="grain absolute inset-0" [style.background]="wash(s().accent)"></div>
        <div class="relative mx-auto max-w-[1560px] px-6 py-20 md:px-12 md:py-28">
          <app-split-heading
            headingId="svc-cta"
            [accent]="s().accent"
            cls="display max-w-[18ch] text-[clamp(2.4rem,5.6vw,4.5rem)] text-cream"
            [lines]="ctaLines()"
          />
          <p [appReveal]="0.1" class="measure mt-8 text-[1.0625rem] leading-[1.75] text-cream/75 md:text-lg">
            {{ s().ctaBody }}
          </p>
          <p class="mt-11 flex flex-wrap gap-4">
            <a
              [routerLink]="['/']"
              fragment="contact"
              class="label group inline-flex items-center gap-4 bg-glow px-8 py-4 text-[10px] text-night transition hover:bg-lantern"
            >
              {{ s().heroCta }}
              <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
            </a>
            <a
              [routerLink]="['/']"
              fragment="services"
              class="label inline-flex items-center gap-4 border hairline px-8 py-4 text-[10px] text-cream transition hover:border-cream"
              >Back to the seven rooms</a
            >
          </p>
          <p class="label mt-16 border-t hairline pt-6 text-[8px] leading-relaxed text-cream/40">{{ s().footnote }}</p>
        </div>
      </section>

      <!-- 10 NEXT PILLAR ------------------------------------------------------ -->
      <nav aria-label="Next pillar" class="border-t hairline">
        <div class="mx-auto max-w-[1560px] px-6 py-12 md:px-12">
          <a [routerLink]="['/services', next().slug]" class="group flex flex-wrap items-end justify-between gap-6">
            <span>
              <span class="label text-[8px] text-cream/40">Next pillar &middot; {{ next().index }}</span>
              <span class="mt-4 block font-serif text-[2rem] leading-tight text-cream md:text-[2.75rem]">{{
                next().cardTitle
              }}</span>
            </span>
            <span class="label inline-flex items-center gap-4 text-[9px]" [style.color]="next().accent">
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
    ' radial-gradient(70% 70% at 88% 0%, rgba(240,184,96,0.1), transparent 70%)';
}
