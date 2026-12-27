import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WordmarkComponent } from './wordmark.component';
import { STATIONS } from '../data/story';
import { ADDRESS, EMAIL, GENAI_PLAYLIST, LINKEDIN, PHONE, PHONE_HREF, REGIONS, TAGLINE } from '../data/site';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, WordmarkComponent],
  template: `
    <footer class="relative border-t hairline bg-night">
      <div class="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-20">
        <div class="grid gap-12 lg:grid-cols-[1.1fr_1fr_0.9fr]">
          <div>
            <app-wordmark [dark]="true" />
            <p class="mono mt-6 text-[10px] text-cream/45">{{ tagline }}</p>
            <p class="measure mt-6 text-[13px] leading-relaxed text-cream/55">{{ address }}</p>
          </div>

          <nav aria-labelledby="footer-pillars">
            <h2 id="footer-pillars" class="mono text-[9px] text-cream/40">The seven pillars</h2>
            <ul class="mt-5 grid gap-2.5">
              @for (st of stations; track st.slug) {
                <li>
                  <a
                    [routerLink]="['/services', st.slug]"
                    class="group flex items-baseline gap-3 text-[14px] text-cream/75 transition hover:text-cream"
                  >
                    <span class="mono text-[9px]" [style.color]="st.accent">{{ st.n }}</span>
                    {{ st.pillar }}
                  </a>
                </li>
              }
            </ul>
          </nav>

          <div>
            <h2 class="mono text-[9px] text-cream/40">Get in touch</h2>
            <ul class="mt-5 grid gap-2.5 text-[14px]">
              <li>
                <a [href]="mailto" class="text-cream/75 underline decoration-cream/20 underline-offset-4">{{
                  email
                }}</a>
              </li>
              <li>
                <a [href]="phoneHref" class="text-cream/75 underline decoration-cream/20 underline-offset-4">{{
                  phone
                }}</a>
              </li>
              <li>
                <a
                  [href]="linkedin"
                  target="_blank"
                  rel="noopener"
                  class="text-cream/75 underline decoration-cream/20 underline-offset-4"
                  >LinkedIn <span aria-hidden="true">&nearr;</span></a
                >
              </li>
              <li>
                <a
                  [href]="playlist"
                  target="_blank"
                  rel="noopener"
                  class="text-cream/75 underline decoration-cream/20 underline-offset-4"
                  >GenAI playlist <span aria-hidden="true">&nearr;</span></a
                >
              </li>
            </ul>

            <h2 class="mono mt-8 text-[9px] text-cream/40">Regions</h2>
            <ul class="mt-4 flex flex-wrap gap-2">
              @for (r of regions; track r) {
                <li class="rounded-full border hairline px-3 py-1.5 text-[11px] text-cream/60">{{ r }}</li>
              }
            </ul>
          </div>
        </div>

        <div class="mt-14 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-8">
          <p class="mono text-[9px] text-cream/35">
            &copy; {{ year }} Northwind Advisory &middot; All rights reserved
          </p>
          <p class="mono text-[9px] text-cream/35">Seven rooms, one engagement</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  protected stations = STATIONS;
  protected regions = REGIONS;
  protected tagline = TAGLINE;
  protected address = ADDRESS;
  protected email = EMAIL;
  protected mailto = `mailto:${EMAIL}`;
  protected phone = PHONE;
  protected phoneHref = PHONE_HREF;
  protected linkedin = LINKEDIN;
  protected playlist = GENAI_PLAYLIST;
  protected year = new Date().getFullYear();
}
