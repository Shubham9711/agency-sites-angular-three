import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../core/reveal.directive';
import { SeoService } from '../core/seo.service';
import { SERVICES, getService } from '../data/services';
import { EMAIL } from '../data/site';
import { getStation } from '../data/story';
import { PanelHostComponent } from '../panels/panel-host.component';
import { FaqSectionComponent } from '../sections/faq-section.component';
import { CtaBandComponent } from '../shared/cta-band.component';

/**
 * One pillar, every field of its Service record.
 *
 * `metrics` is the deliberate empty slot. Entries flagged `pending: true` are
 * dropped before render, and if nothing survives the whole block disappears -
 * no zero, no dash, no "coming soon".
 */
@Component({
  selector: 'app-service-page',
  standalone: true,
  imports: [RouterLink, RevealDirective, PanelHostComponent, FaqSectionComponent, CtaBandComponent],
  template: `
    @if (service(); as s) {
      <article>
        <!-- ----------------------------------------------------------- hero -->
        <section class="relative overflow-hidden pb-12 pt-[104px] md:pb-20 md:pt-[148px]">
          <div class="grid-bg pointer-events-none absolute inset-0" aria-hidden="true"></div>
          <span
            class="glow -top-20 left-1/3 h-72 w-72 opacity-60"
            [style.background]="accentGlow()"
            aria-hidden="true"
          ></span>

          <div class="shell relative">
            <nav class="mb-8 flex items-center gap-2" aria-label="Breadcrumb">
              <a class="mono text-[10px] text-faint transition-colors hover:text-cream" routerLink="/">Home</a>
              <span class="mono text-[10px] text-faint" aria-hidden="true">/</span>
              <span class="mono text-[10px] text-mute">{{ s.cardTitle }}</span>
            </nav>

            <div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div class="lg:col-span-6" appReveal>
                <div class="flex flex-wrap items-center gap-3">
                  <p class="eyebrow">{{ s.kicker }}</p>
                  @if (s.isNew) {
                    <span class="chip border-ember/35 text-ember-300">New</span>
                  }
                </div>
                <h1 class="mt-6 text-[clamp(2.1rem,5.6vw,3.9rem)]">
                  {{ s.titleA }} <span class="text-mute">{{ s.titleB }}</span>
                </h1>
                <p class="lede mt-6">{{ s.standfirst }}</p>
                <div class="mt-8 flex flex-wrap gap-3">
                  <a class="btn btn-primary" routerLink="/" fragment="contact">{{ s.heroCta }}</a>
                  <a class="btn btn-ghost" [href]="mailto">Email us</a>
                </div>
                <dl class="mt-9 grid gap-5 sm:grid-cols-2">
                  <div>
                    <dt class="mono text-[9px] text-faint">Engagement</dt>
                    <dd class="mt-2 text-[0.9375rem] font-semibold text-cream">{{ s.engagement }}</dd>
                  </div>
                  <div>
                    <dt class="mono text-[9px] text-faint">Starting shape</dt>
                    <dd class="mt-2 text-[0.9375rem] font-semibold text-cream">{{ s.startingShape }}</dd>
                  </div>
                </dl>
              </div>

              <div class="relative lg:col-span-6" appReveal="110">
                <app-panel-host [kind]="s.instrument" />
                <p class="quiet mt-4">A live example of what this pillar hands over. Not client data.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- --------------------------------------------------- what it is -->
        <section class="shell py-12 md:py-20">
          <div class="grid gap-9 lg:grid-cols-12 lg:gap-14">
            <div class="lg:col-span-5" appReveal>
              <h2 class="text-[clamp(1.7rem,3.8vw,2.5rem)]">
                {{ s.offeringsTitleA }} <span class="serifline text-ember-300">{{ s.offeringsTitleB }}</span>
              </h2>
              <p class="lede mt-5">{{ s.offeringsBody }}</p>
              <p class="lede mt-5">{{ s.description }}</p>
              @if (station(); as st) {
                <blockquote class="mt-8 border-l-2 border-ember/60 pl-5">
                  <p class="serifline text-xl text-cream md:text-2xl">{{ st.line }}</p>
                </blockquote>
              }
            </div>

            <div class="lg:col-span-7" appReveal="70">
              <p class="mono text-[10px] text-faint">What is included</p>
              <ul class="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                @for (d of s.deliverables; track d) {
                  <li class="flex items-start gap-2.5 text-[0.9375rem] text-mute">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      class="mt-1 shrink-0 text-ember"
                      aria-hidden="true"
                    >
                      <path d="M4 13 L9 18 L20 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                    </svg>
                    <span>{{ d }}</span>
                  </li>
                }
              </ul>
            </div>
          </div>
        </section>

        <!-- ----------------------------------------------------- playbook -->
        <section class="bg-ink-850 py-14 md:py-24">
          <div class="shell">
            <div class="max-w-3xl" appReveal>
              <p class="eyebrow">{{ s.playbookLabel }}</p>
              <h2 class="mt-5 text-[clamp(1.8rem,4.2vw,2.8rem)]">
                {{ s.playbookTitleA }}<span class="serifline text-ember-300">{{ s.playbookTitleEm }}</span
                >&nbsp;{{ s.playbookTitleB }}
              </h2>
              <p class="lede mt-5">{{ s.playbookBody }}</p>
            </div>

            <ol class="mt-10 grid gap-4 md:mt-14 lg:grid-cols-3">
              @for (step of s.steps; track step.tag) {
                <li class="card-dark flex flex-col gap-3 p-7" appReveal="{{ $index * 70 }}">
                  <span class="mono text-[10px] text-ember">{{ step.tag }}</span>
                  <h3 class="text-lg">{{ step.title }}</h3>
                  <p class="lede text-[0.9375rem]">{{ step.body }}</p>
                </li>
              }
            </ol>
          </div>
        </section>

        <!-- ------------------------------------------- audience and goals -->
        <section class="shell py-14 md:py-24">
          <div class="grid gap-9 lg:grid-cols-12 lg:gap-14">
            <div class="lg:col-span-5" appReveal>
              <h2 class="text-[clamp(1.7rem,3.8vw,2.5rem)]">{{ s.audienceTitle }}</h2>
              <p class="lede mt-5">{{ s.audienceBody }}</p>
              @if (station(); as st) {
                <p class="lede mt-5">{{ st.bridge }}</p>
              }
            </div>
            <div class="lg:col-span-7" appReveal="70">
              <p class="mono text-[10px] text-faint">What you should end up with</p>
              <ul class="mt-5 grid gap-3 sm:grid-cols-2">
                @for (g of s.goals; track g) {
                  <li class="card-dark flex items-start gap-3 p-5">
                    <span class="mono mt-0.5 text-[10px] text-ember">{{ '0' + ($index + 1) }}</span>
                    <span class="text-[0.9375rem] text-cream">{{ g }}</span>
                  </li>
                }
              </ul>

              <!--
                Real, checkable numbers go here when there are some. Until a
                client agrees in writing to a published figure, the pending flag keeps
                this block off the page entirely.
              -->
              @if (metrics().length) {
                <div class="hair-t mt-8 pt-7">
                  <p class="mono text-[9px] text-faint">Checkable</p>
                  <ul class="mt-5 grid gap-6 sm:grid-cols-2">
                    @for (m of metrics(); track m.label) {
                      <li>
                        <span class="block text-[2rem] font-semibold leading-none tracking-[-0.04em] text-cream">{{
                          m.value
                        }}</span>
                        <p class="mono mt-2 text-[9px] text-faint">{{ m.label }}</p>
                      </li>
                    }
                  </ul>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- --------------------------------------------- the room, in photo -->
        @if (station(); as st) {
          @if (st.image) {
            <section class="shell py-6 md:py-10">
              <figure class="grid gap-7 lg:grid-cols-12 lg:items-center lg:gap-12" appReveal>
                <div class="lg:col-span-7">
                  <div class="photo-frame aspect-[3/2]">
                    <img [src]="st.image.src" [alt]="st.image.alt" width="1200" height="800" loading="lazy" decoding="async" />
                  </div>
                </div>
                <figcaption class="lg:col-span-5">
                  <p class="mono text-[10px] text-ember">{{ st.chapter }}</p>
                  <ul class="mt-5 flex flex-col gap-4">
                    @for (h of st.hotspots; track h.id) {
                      <li>
                        <p class="text-[0.9375rem] font-semibold text-cream">{{ h.label }}</p>
                        <p class="lede mt-1 text-[0.875rem]">{{ h.body }}</p>
                      </li>
                    }
                  </ul>
                  <p class="photo-credit mt-6">{{ st.image.credit }} &mdash; stock photography, not a client site</p>
                </figcaption>
              </figure>
            </section>
          }
        }

        <app-faq-section
          [items]="s.faqs"
          kicker="Questions"
          [heading]="'About ' + s.cardTitle.toLowerCase() + '.'"
          [id]="'faq-' + s.slug"
        />

        <!-- ------------------------------------------------- other pillars -->
        <section class="shell py-10 md:py-16">
          <div class="hair-t pt-10" appReveal>
            <p class="mono text-[10px] text-faint">The other pillars</p>
            <ul class="mt-6 grid gap-3 md:grid-cols-3">
              @for (o of others(); track o.slug) {
                <li>
                  <a
                    class="card-dark card-dark-hover flex h-full flex-col gap-2 p-5"
                    [routerLink]="['/services', o.slug]"
                  >
                    <span class="mono text-[10px] text-ember">{{ o.index }}</span>
                    <span class="text-base font-semibold tracking-[-0.02em] text-cream">{{ o.cardTitle }}</span>
                    <span class="lede text-[0.875rem]">{{ o.cardBody }}</span>
                  </a>
                </li>
              }
            </ul>
          </div>
        </section>

        <app-cta-band
          kicker="Next step"
          [titleA]="s.ctaTitleA"
          [titleB]="s.ctaTitleB"
          [body]="s.ctaBody"
          [cta]="s.heroCta"
          [footnote]="s.footnote"
        />
      </article>
    } @else {
      <section class="shell flex min-h-[70vh] flex-col justify-center py-24">
        <p class="eyebrow">Not found</p>
        <h1 class="mt-5 text-[clamp(2rem,5vw,3.2rem)]">That pillar does not exist.</h1>
        <p class="lede mt-5">There are seven, and they are all listed below.</p>
        <ul class="mt-8 flex flex-wrap gap-2">
          @for (o of all; track o.slug) {
            <li><a class="btn btn-sm btn-ghost" [routerLink]="['/services', o.slug]">{{ o.cardTitle }}</a></li>
          }
        </ul>
      </section>
    }
  `,
})
export class ServicePageComponent {
  /** Bound from the route by withComponentInputBinding(). */
  slug = input.required<string>();

  protected readonly all = SERVICES;
  protected readonly mailto = `mailto:${EMAIL}`;

  protected service = computed(() => getService(this.slug()));
  protected station = computed(() => getStation(this.slug()));

  /** Pending metrics are dropped outright, never rendered as a placeholder. */
  protected metrics = computed(() => (this.service()?.metrics ?? []).filter((m) => !m.pending && m.value));

  protected others = computed(() => SERVICES.filter((s) => s.slug !== this.slug()).slice(0, 3));

  /** The one place a pillar's own accent is used: a soft tint behind its panel. */
  protected accentGlow = computed(() => {
    const hex = (this.service()?.accent ?? '#ff5a2b').replace('#', '');
    const r = parseInt(hex.slice(0, 2), 16) || 255;
    const g = parseInt(hex.slice(2, 4), 16) || 90;
    const b = parseInt(hex.slice(4, 6), 16) || 43;
    return `rgba(${r}, ${g}, ${b}, 0.26)`;
  });

  private seo = inject(SeoService);

  constructor() {
    effect(() => {
      const s = this.service();
      if (s) this.seo.set(`${s.metaTitle} - Northwind Advisory`, s.description.slice(0, 180));
      else this.seo.set('Not found - Northwind Advisory', 'This page does not exist.');
    });
  }
}
