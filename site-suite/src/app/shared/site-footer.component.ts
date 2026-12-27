import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../data/services';
import {
  ADDRESS,
  EMAIL,
  GENAI_PLAYLIST,
  LINKEDIN,
  PHONE,
  PHONE_HREF,
  REGIONS,
  TAGLINE,
} from '../data/site';
import { WordmarkComponent } from '../wordmark.component';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink, WordmarkComponent],
  template: `
    <footer class="hair-t bg-ink-950">
      <div class="shell grid gap-10 py-14 md:grid-cols-12 md:py-18">
        <div class="md:col-span-5">
          <app-wordmark [dark]="true" accent="#ff5a2b" />
          <p class="lede mt-5 max-w-sm text-[0.9375rem]">{{ tagline }}</p>
          <ul class="mt-6 flex flex-wrap gap-1.5">
            @for (r of regions; track r) {
              <li class="chip">{{ r }}</li>
            }
          </ul>
        </div>

        <nav class="md:col-span-4" aria-label="Services">
          <h2 class="mono text-[10px] text-faint">Seven pillars</h2>
          <ul class="mt-4 flex flex-col gap-2.5">
            @for (s of services; track s.slug) {
              <li>
                <a class="text-[0.9375rem] text-mute transition-colors hover:text-cream" [routerLink]="['/services', s.slug]">
                  {{ s.cardTitle }}
                </a>
              </li>
            }
          </ul>
        </nav>

        <div class="md:col-span-3">
          <h2 class="mono text-[10px] text-faint">Contact</h2>
          <ul class="mt-4 flex flex-col gap-2.5 text-[0.9375rem] text-mute">
            <li><a class="transition-colors hover:text-cream" [href]="'mailto:' + email">{{ email }}</a></li>
            <li><a class="transition-colors hover:text-cream" [href]="phoneHref">{{ phone }}</a></li>
            <li>
              <a class="transition-colors hover:text-cream" [href]="linkedin" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a class="transition-colors hover:text-cream" [href]="playlist" target="_blank" rel="noopener noreferrer">
                GenAI training playlist
              </a>
            </li>
          </ul>
          <p class="quiet mt-5">{{ address }}</p>
        </div>
      </div>

      <div class="shell hair-t flex flex-col gap-2 py-6 md:flex-row md:items-center md:justify-between">
        <p class="quiet">&copy; {{ year }} Northwind Advisory. All rights reserved.</p>
        <p class="quiet">
          Photography credited in place. Panels on this site are illustrative examples, not client data.
        </p>
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {
  protected readonly services = SERVICES;
  protected readonly regions = REGIONS;
  protected readonly tagline = TAGLINE;
  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly linkedin = LINKEDIN;
  protected readonly playlist = GENAI_PLAYLIST;
  protected readonly address = ADDRESS;
  protected readonly year = new Date().getFullYear();
}
