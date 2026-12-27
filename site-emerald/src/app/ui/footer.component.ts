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
    <footer class="relative border-t-2 border-glow/25 bg-night">
      <div class="mx-auto max-w-[1560px] px-6 py-16 md:px-12 md:py-20">
        <div class="grid gap-12 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <app-wordmark [dark]="true" />
            <p class="label mt-7 text-[9px] text-cream/45">{{ tagline }}</p>
            <p class="measure mt-6 text-[13px] leading-[1.7] text-cream/55">{{ address }}</p>
          </div>

          <nav aria-labelledby="footer-pillars" class="lg:col-span-4">
            <h2 id="footer-pillars" class="label text-[9px] text-cream/40">The seven rooms</h2>
            <ul class="mt-6 border-t hairline">
              @for (st of stations; track st.slug) {
                <li class="border-b hairline">
                  <a
                    [routerLink]="['/services', st.slug]"
                    class="group flex items-baseline gap-4 py-2.5 text-[14px] text-cream/75 transition hover:text-cream"
                  >
                    <span class="label text-[8px]" [style.color]="st.accent">{{ st.n }}</span>
                    {{ st.pillar }}
                  </a>
                </li>
              }
            </ul>
          </nav>

          <div class="lg:col-span-3 lg:col-start-10">
            <h2 class="label text-[9px] text-cream/40">Get in touch</h2>
            <ul class="mt-6 grid gap-2.5 text-[14px]">
              <li>
                <a [href]="mailto" class="text-cream/75 underline decoration-glow/30 underline-offset-[5px]">{{
                  email
                }}</a>
              </li>
              <li>
                <a [href]="phoneHref" class="text-cream/75 underline decoration-glow/30 underline-offset-[5px]">{{
                  phone
                }}</a>
              </li>
              <li>
                <a
                  [href]="linkedin"
                  target="_blank"
                  rel="noopener"
                  class="text-cream/75 underline decoration-glow/30 underline-offset-[5px]"
                  >LinkedIn <span aria-hidden="true">&nearr;</span></a
                >
              </li>
              <li>
                <a
                  [href]="playlist"
                  target="_blank"
                  rel="noopener"
                  class="text-cream/75 underline decoration-glow/30 underline-offset-[5px]"
                  >GenAI playlist <span aria-hidden="true">&nearr;</span></a
                >
              </li>
            </ul>

            <h2 class="label mt-10 text-[9px] text-cream/40">Regions</h2>
            <ul class="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
              @for (r of regions; track r) {
                <li class="text-[13px] text-cream/60">{{ r }}</li>
              }
            </ul>
          </div>
        </div>

        <div class="mt-16 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-8">
          <p class="label text-[8px] text-cream/35">
            &copy; {{ year }} Northwind Advisory &middot; All rights reserved
          </p>
          <p class="label text-[8px] text-cream/35">Seven rooms, one engagement</p>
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
