import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../core/reveal.directive';
import { SERVICES } from '../data/services';

/** The index of all seven pillars, each one a route of its own. */
@Component({
  selector: 'app-pillars-section',
  standalone: true,
  imports: [RouterLink, RevealDirective],
  template: `
    <section class="shell py-16 md:py-26">
      <div class="flex flex-wrap items-end justify-between gap-6" appReveal>
        <div class="max-w-2xl">
          <p class="eyebrow">Seven pillars, one team</p>
          <h2 class="mt-5 text-[clamp(1.95rem,4.8vw,3.3rem)]">
            Pick the one you need.
            <span class="serifline text-ember-300">We will tell you if it is the wrong one.</span>
          </h2>
        </div>
        <p class="lede max-w-sm text-[0.9375rem]">
          Engagements start small and specific: a cohort, a sprint, an audit, a month-end close.
        </p>
      </div>

      <ul class="mt-10 grid gap-4 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
        @for (s of services; track s.slug) {
          <li appReveal="{{ $index * 50 }}">
            <a class="card-dark card-dark-hover flex h-full flex-col gap-4 p-6" [routerLink]="['/services', s.slug]">
              <div class="flex items-center gap-3">
                <span class="mono text-[10px] text-ember">{{ s.index }}</span>
                <span class="mono text-[9px] text-faint">{{ s.label }}</span>
                @if (s.isNew) {
                  <span class="chip ml-auto border-ember/35 text-ember-300">New</span>
                }
              </div>
              <h3 class="text-xl">{{ s.cardTitle }}</h3>
              <p class="lede text-[0.9375rem]">{{ s.cardBody }}</p>
              <ul class="mt-auto flex flex-wrap gap-1.5 pt-2">
                @for (b of s.cardBullets; track b) {
                  <li class="chip">{{ b }}</li>
                }
              </ul>
              <span class="linky mt-2 self-start">
                {{ s.cardLink }}
                <span class="linky-arrow" aria-hidden="true">&#8599;</span>
              </span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
})
export class PillarsSectionComponent {
  protected readonly services = SERVICES;
}
