import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { SeoService } from "../core/seo.service";
import { PILLARS } from "../core/press";
import { EMAIL } from "../data/site";

@Component({
  selector: "app-not-found",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="route-enter shell pt-14 md:pt-20">
      <hr class="rule-thick" />
      <p class="kicker kicker-ink mt-3 m-0">Error 404</p>
      <hr class="rule mt-3" />

      <div class="mt-10 grid gap-x-10 gap-y-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <h1 class="font-display text-hed-1 text-balance m-0">
            There is no page at this address.
          </h1>
          <p class="copy measure-wide mt-7 m-0">
            The link may be old, or mistyped. Everything this site publishes is listed below, and
            the full index is on the front page.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a routerLink="/" class="btn">Back to the front page</a>
            <a [href]="'mailto:' + email" class="btn btn-ghost">Email us instead</a>
          </div>
        </div>

        <nav class="lg:col-span-5" aria-label="The seven pillars">
          <p class="kicker m-0">The index</p>
          <ul class="mt-4 m-0 list-none p-0">
            @for (p of pillars; track p.service.slug) {
              <li class="border-b border-rule-soft">
                <a
                  [routerLink]="['/pillars', p.service.slug]"
                  class="link-quiet flex items-baseline gap-4 py-2.5 hover:text-oxide"
                >
                  <span class="folio text-ink-3">{{ p.service.index }}</span>
                  <span>{{ p.service.cardTitle }}</span>
                </a>
              </li>
            }
            <li class="border-b border-rule-soft">
              <a routerLink="/firm" class="link-quiet flex gap-4 py-2.5 hover:text-oxide"
                ><span class="folio text-ink-3">&#8212;</span><span>The Firm</span></a
              >
            </li>
            <li>
              <a routerLink="/contact" class="link-quiet flex gap-4 py-2.5 hover:text-oxide"
                ><span class="folio text-ink-3">&#8212;</span><span>Contact</span></a
              >
            </li>
          </ul>
        </nav>
      </div>
    </div>
  `,
})
export class NotFoundComponent {
  private readonly seo = inject(SeoService);
  protected readonly pillars = PILLARS;
  protected readonly email = EMAIL;

  constructor() {
    this.seo.apply({
      title: "Page not found",
      description: "There is no page at this address. The full index is on the front page.",
      path: "/404",
    });
  }
}
