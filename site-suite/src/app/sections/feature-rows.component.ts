import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../core/reveal.directive';
import { SERVICES } from '../data/services';
import { PanelHostComponent } from '../panels/panel-host.component';

/** Alternating feature rows: copy on one side, a live panel on the other. */
@Component({
  selector: 'app-feature-rows',
  standalone: true,
  imports: [RouterLink, RevealDirective, PanelHostComponent],
  template: `
    <section class="shell flex flex-col gap-16 py-10 md:gap-28 md:py-16">
      @for (s of rows; track s.slug) {
        <div class="row-alt grid items-center gap-9 lg:grid-cols-12 lg:gap-14" [class.row-flip]="$odd">
          <div class="row-copy lg:col-span-5" appReveal>
            <p class="eyebrow">{{ s.kicker }}</p>
            <h3 class="mt-5 text-[clamp(1.7rem,3.8vw,2.6rem)]">
              {{ s.titleA }} <span class="text-mute">{{ s.titleB }}</span>
            </h3>
            <p class="lede mt-5">{{ s.standfirst }}</p>
            <ul class="mt-6 flex flex-col gap-2.5">
              @for (d of s.deliverables.slice(0, 4); track d) {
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
            <div class="mt-7 flex flex-wrap items-center gap-4">
              <a class="linky" [routerLink]="['/services', s.slug]">
                {{ s.cardLink }}
                <span class="linky-arrow" aria-hidden="true">&#8599;</span>
              </a>
              <span class="chip">{{ s.engagement }}</span>
            </div>
          </div>

          <div class="row-panel relative lg:col-span-7" appReveal="80">
            <span
              class="glow glow-row h-56 w-56"
              [class.glow-ember]="$even"
              [class.glow-cool]="$odd"
              aria-hidden="true"
            ></span>
            <div class="relative">
              <app-panel-host [kind]="s.instrument" />
            </div>
          </div>
        </div>
      }
    </section>
  `,
})
export class FeatureRowsComponent {
  /** Data science & engineering, then Web & app development. */
  protected readonly rows = SERVICES.filter(
    (s) => s.slug === 'data-science-engineering' || s.slug === 'web-app-development',
  );
}
