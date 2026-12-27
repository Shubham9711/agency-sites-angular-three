import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { PILLARS } from "../core/press";
import {
  ADDRESS,
  EMAIL,
  GENAI_PLAYLIST,
  INDUSTRIES,
  LINKEDIN,
  PHONE,
  PHONE_HREF,
  REGIONS,
  TAGLINE,
} from "../data/site";

/** The colophon: contact block, index, regions, and the imprint rule. */
@Component({
  selector: "app-colophon",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <footer class="mt-24 bg-paper-2 pb-10 pt-14 md:mt-32 md:pt-20">
      <div class="shell">
        <hr class="rule-thick" />

        <div class="grid gap-x-10 gap-y-12 pt-10 md:grid-cols-2 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <p class="kicker">Correspondence</p>
            <p class="mt-5 text-hed-3 font-display">{{ tagline }}</p>
            <ul class="mt-6 m-0 list-none space-y-2.5 p-0 copy-tight">
              <li>
                <a class="link" [href]="'mailto:' + email">{{ email }}</a>
              </li>
              <li>
                <a class="link" [href]="phoneHref">{{ phone }}</a>
              </li>
              <li>
                <a class="link" [href]="linkedin" rel="noopener noreferrer" target="_blank"
                  >LinkedIn<span class="sr-only"> (opens in a new tab)</span></a
                >
              </li>
              <li>
                <a class="link" [href]="playlist" rel="noopener noreferrer" target="_blank"
                  >Public GenAI training playlist<span class="sr-only"> (opens in a new tab)</span></a
                >
              </li>
            </ul>
            <address class="mt-6 not-italic copy-tight max-w-[18rem]">{{ address }}</address>
          </div>

          <nav class="lg:col-span-4" aria-label="The seven pillars">
            <p class="kicker">The index</p>
            <ul class="mt-5 m-0 list-none p-0">
              @for (p of pillars; track p.service.slug) {
                <li class="border-b border-rule-soft">
                  <a
                    [routerLink]="['/pillars', p.service.slug]"
                    class="link-quiet flex items-baseline gap-4 py-2.5 hover:text-oxide"
                  >
                    <span class="folio text-ink-3">{{ p.service.index }}</span>
                    <span class="flex-1">{{ p.service.cardTitle }}</span>
                  </a>
                </li>
              }
            </ul>
          </nav>

          <div class="lg:col-span-4">
            <p class="kicker">Delivered across</p>
            <p class="mt-5 copy-tight">{{ regions }}</p>
            <p class="kicker mt-8">Industries</p>
            <p class="mt-5 copy-tight">{{ industries }}</p>
            <ul class="mt-8 m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
              <li><a routerLink="/firm" class="link">The Firm</a></li>
              <li><a routerLink="/contact" class="link">Contact</a></li>
            </ul>
          </div>
        </div>

        <hr class="rule mt-12" />
        <div
          class="flex flex-col gap-3 pt-5 sm:flex-row sm:items-baseline sm:justify-between"
        >
          <p class="kicker m-0">
            &#169; {{ year }} Northwind Advisory &#183; Gurugram, India
          </p>
          <p class="kicker m-0">
            Photography licensed from Pexels &#183; credited beside each image
          </p>
        </div>
      </div>
    </footer>
  `,
})
export class ColophonComponent {
  protected readonly pillars = PILLARS;
  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly address = ADDRESS;
  protected readonly linkedin = LINKEDIN;
  protected readonly playlist = GENAI_PLAYLIST;
  protected readonly tagline = TAGLINE;
  protected readonly regions = REGIONS.join(", ");
  protected readonly industries = INDUSTRIES.join(", ");
  protected readonly year = new Date().getFullYear();
}
