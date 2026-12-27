import { ChangeDetectionStrategy, Component, computed, input, signal } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { WordmarkComponent } from "../wordmark.component";
import { PILLARS } from "../core/press";
import { TAGLINE } from "../data/site";

/**
 * The running head. A rule, the mark, four destinations and a reading-progress
 * hairline that only appears while an article is open.
 */
@Component({
  selector: "app-masthead",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, WordmarkComponent],
  template: `
    <header class="masthead">
      <div class="shell">
        <div class="flex h-[68px] items-center justify-between gap-6 lg:h-[76px]">
          <a routerLink="/" class="link-quiet shrink-0" aria-label="Northwind Advisory, home">
            <app-wordmark accent="#a93a1d" />
          </a>

          <nav class="hidden items-center gap-8 lg:flex" aria-label="Primary">
            <a
              routerLink="/"
              fragment="index"
              class="navlink"
              routerLinkActive="navlink-active"
              [routerLinkActiveOptions]="{ exact: true }"
              >The Index</a
            >
            <a routerLink="/firm" class="navlink" routerLinkActive="navlink-active">The Firm</a>
            <a routerLink="/contact" class="navlink" routerLinkActive="navlink-active">Contact</a>
            <a routerLink="/contact" class="btn px-5 py-2.5">Start a conversation</a>
          </nav>

          <button
            type="button"
            class="btn btn-ghost px-4 py-2 lg:hidden"
            [attr.aria-expanded]="open()"
            aria-controls="mobile-nav"
            (click)="open.set(!open())"
          >
            {{ open() ? "Close" : "Menu" }}
          </button>
        </div>
      </div>

      <!-- Reading progress. Hidden entirely outside article routes. -->
      @if (showProgress()) {
        <div
          class="h-[3px] w-full bg-rule-soft"
          role="progressbar"
          aria-label="Article reading progress"
          [attr.aria-valuenow]="progressPercent()"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="h-full bg-oxide transition-[width] duration-150 ease-out"
            [style.width.%]="progressPercent()"
          ></div>
        </div>
      }

      @if (open()) {
        <div id="mobile-nav" class="border-t border-rule bg-paper lg:hidden">
          <nav class="shell py-6" aria-label="Primary, mobile">
            <ul class="m-0 list-none space-y-1 p-0">
              <li>
                <a
                  routerLink="/"
                  fragment="index"
                  class="link-quiet block border-b border-rule-soft py-3 text-hed-4"
                  (click)="open.set(false)"
                  >The Index</a
                >
              </li>
              @for (p of pillars; track p.service.slug) {
                <li>
                  <a
                    [routerLink]="['/pillars', p.service.slug]"
                    class="link-quiet flex items-baseline gap-3 border-b border-rule-soft py-2.5"
                    (click)="open.set(false)"
                  >
                    <span class="folio text-ink-3">{{ p.service.index }}</span>
                    <span>{{ p.service.cardTitle }}</span>
                  </a>
                </li>
              }
              <li>
                <a
                  routerLink="/firm"
                  class="link-quiet block border-b border-rule-soft py-3 text-hed-4"
                  (click)="open.set(false)"
                  >The Firm</a
                >
              </li>
              <li>
                <a
                  routerLink="/contact"
                  class="link-quiet block py-3 text-hed-4"
                  (click)="open.set(false)"
                  >Contact</a
                >
              </li>
            </ul>
            <p class="kicker mt-5">{{ tagline }}</p>
          </nav>
        </div>
      }
    </header>
  `,
})
export class MastheadComponent {
  /** 0-1 reading progress, supplied by the shell. */
  readonly progress = input(0);
  readonly showProgress = input(false);

  protected readonly open = signal(false);
  protected readonly pillars = PILLARS;
  protected readonly tagline = TAGLINE;

  protected readonly progressPercent = computed(() =>
    Math.round(Math.min(1, Math.max(0, this.progress())) * 100),
  );
}
