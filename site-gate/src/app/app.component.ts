import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { scroll } from 'motion';

import { WordmarkComponent } from './wordmark.component';
import { PreloaderComponent } from './ui/preloader.component';
import { CursorComponent } from './ui/cursor.component';
import { SmoothScrollService } from './core/smooth-scroll.service';
import { GateService } from './core/gate.service';
import { crop, PORTRAIT } from './core/img';
import { STATIONS } from './data/story';
import { SERVICES } from './data/services';
import {
  ADDRESS,
  EMAIL,
  GENAI_PLAYLIST,
  LINKEDIN,
  NAV,
  PHONE,
  PHONE_HREF,
  TAGLINE,
} from './data/site';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, WordmarkComponent, PreloaderComponent, CursorComponent],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>

    <app-preloader [warm]="warm" (opened)="onGateOpen()" />
    <app-cursor />

    <div class="texture">
      <div class="texture-grain"></div>
      <div class="texture-scan"></div>
      <div class="texture-vignette"></div>
    </div>

    <!-- ================================ HEADER ============================ -->
    <header
      class="fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500"
      [style.background-color]="compact() ? 'rgba(7,7,7,0.86)' : 'transparent'"
      [style.backdrop-filter]="compact() ? 'blur(14px)' : 'none'"
      [style.border-bottom]="compact() ? '1px solid #1a1a1a' : '1px solid transparent'"
    >
      <div
        class="shell flex items-center justify-between transition-[padding] duration-500"
        [style.padding-block]="compact() ? '0.75rem' : '1.25rem'"
      >
        <a
          routerLink="/"
          class="text-bone hover:text-chalk transition-colors duration-300"
          data-cursor="Home"
          aria-label="Northwind Advisory, home"
        >
          <app-wordmark />
        </a>

        <nav class="hidden items-center gap-9 lg:flex" aria-label="Sections">
          @for (item of nav; track item.fragment) {
            <button type="button" class="machine link-draw hover:text-bone" (click)="jump(item.fragment)">
              {{ item.label }}
            </button>
          }
        </nav>

        <div class="flex items-center gap-3">
          <button
            type="button"
            class="btn btn-signal hidden md:inline-flex"
            data-magnet
            data-cursor="Write"
            (click)="jump('contact')"
          >
            <span class="magnet-inner">Make contact</span>
          </button>

          <button
            type="button"
            class="machine border border-iron px-4 py-3 lg:hidden"
            [attr.aria-expanded]="menu()"
            aria-controls="mobile-nav"
            (click)="menu.set(!menu())"
          >
            {{ menu() ? 'Close' : 'Menu' }}
          </button>
        </div>
      </div>
    </header>

    <!-- ============================= MOBILE NAV =========================== -->
    <div
      id="mobile-nav"
      class="fixed inset-0 z-40 flex flex-col justify-end bg-void/95 px-6 pb-14 pt-28 transition-[opacity,transform] duration-500 lg:hidden"
      [style.opacity]="menu() ? '1' : '0'"
      [style.transform]="menu() ? 'translateY(0)' : 'translateY(-12px)'"
      [style.pointer-events]="menu() ? 'auto' : 'none'"
      [attr.aria-hidden]="!menu()"
      [attr.inert]="menu() ? null : ''"
    >
      <p class="machine mb-7">Sections</p>
      <nav class="flex flex-col gap-5" aria-label="Sections">
        @for (item of nav; track item.fragment) {
          <button
            type="button"
            class="display text-left text-[clamp(2rem,10vw,3rem)] text-bone"
            (click)="jump(item.fragment)"
          >
            {{ item.label }}
          </button>
        }
        <button
          type="button"
          class="display text-left text-[clamp(2rem,10vw,3rem)] text-signal"
          (click)="jump('contact')"
        >
          Make contact
        </button>
      </nav>
      <p class="machine mt-10">{{ tagline }}</p>
    </div>

    <main id="main">
      <router-outlet />
    </main>

    <!-- ================================ FOOTER ============================ -->
    <footer class="relative z-10 rule-t bg-void">
      <div class="shell py-[clamp(4rem,9vh,7rem)]">
        <div class="flex flex-col gap-14 lg:flex-row lg:justify-between">
          <div class="max-w-md">
            <app-wordmark [size]="'h-11 w-11 shrink-0'" />
            <p class="display mt-8 text-[clamp(1.75rem,4.4vw,2.75rem)] text-bone">
              {{ tagline }}<span class="text-signal">.</span>
            </p>
            <p class="mt-6 max-w-sm text-sm leading-relaxed text-smoke">{{ address }}</p>
          </div>

          <div class="grid gap-10 sm:grid-cols-3 lg:gap-16">
            <div>
              <p class="machine mb-5">Pillars</p>
              <ul class="flex flex-col gap-3">
                @for (s of services; track s.slug) {
                  <li>
                    <a
                      class="link-draw text-sm text-haze hover:text-bone"
                      [routerLink]="['/services', s.slug]"
                      >{{ s.cardTitle }}</a
                    >
                  </li>
                }
              </ul>
            </div>

            <div>
              <p class="machine mb-5">The firm</p>
              <ul class="flex flex-col gap-3">
                @for (item of nav; track item.fragment) {
                  <li>
                    <button
                      type="button"
                      class="link-draw text-sm text-haze hover:text-bone"
                      (click)="jump(item.fragment)"
                    >
                      {{ item.label }}
                    </button>
                  </li>
                }
                <li>
                  <button
                    type="button"
                    class="link-draw text-sm text-haze hover:text-bone"
                    (click)="jump('contact')"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p class="machine mb-5">Reach us</p>
              <ul class="flex flex-col gap-3 text-sm text-haze">
                <li>
                  <a class="link-draw hover:text-bone" [href]="mailto">{{ email }}</a>
                </li>
                <li>
                  <a class="link-draw hover:text-bone" [href]="phoneHref">{{ phone }}</a>
                </li>
                <li>
                  <a
                    class="link-draw hover:text-bone"
                    [href]="linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    >LinkedIn <span aria-hidden="true">&#8599;</span></a
                  >
                </li>
                <li>
                  <a
                    class="link-draw hover:text-bone"
                    [href]="playlist"
                    target="_blank"
                    rel="noopener noreferrer"
                    >GenAI playlist <span aria-hidden="true">&#8599;</span></a
                  >
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="rule-t mt-14 flex flex-col gap-4 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p class="machine">&#169; {{ year }} Northwind DS Consulting</p>
          <p class="machine">Gurugram&nbsp;&#183;&nbsp;IN &#124; Selective intake</p>
        </div>
      </div>
    </footer>
  `,
})
export class AppComponent implements OnInit, OnDestroy {
  readonly nav = NAV;
  readonly services = SERVICES;
  readonly tagline = TAGLINE;
  readonly address = ADDRESS;
  readonly email = EMAIL;
  readonly phone = PHONE;
  readonly phoneHref = PHONE_HREF;
  readonly linkedin = LINKEDIN;
  readonly playlist = GENAI_PLAYLIST;
  readonly mailto = `mailto:${EMAIL}`;
  readonly year = new Date().getFullYear();

  /** The only images the first screens paint, warmed by the preloader. */
  readonly warm = STATIONS.slice(0, 2)
    .map((s) => s.image)
    .filter((i): i is NonNullable<typeof i> => !!i)
    .map((i) => crop(i.src, PORTRAIT));

  compact = signal(false);
  menu = signal(false);
  ready = signal(false);

  private readonly router = inject(Router);
  private readonly scroller = inject(SmoothScrollService);
  private readonly gate = inject(GateService);
  private sub?: Subscription;
  private stopScroll?: VoidFunction;
  private onKey?: (e: KeyboardEvent) => void;
  private fallback = 0;

  ngOnInit(): void {
    try {
      this.stopScroll = scroll((_p: number, info: { y: { current: number } }) => {
        this.compact.set(info.y.current > 40);
      });
    } catch {
      /* header simply stays in its roomy state */
    }

    this.sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        this.menu.set(false);
        this.scroller.scrollTop();
      });

    this.onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.menu.set(false);
    };
    document.addEventListener('keydown', this.onKey);

    // If the preloader is somehow never able to emit, the page still comes
    // alive on its own.
    this.fallback = window.setTimeout(() => this.onGateOpen(), 6000);
  }

  onGateOpen(): void {
    if (this.ready()) return;
    this.ready.set(true);
    window.clearTimeout(this.fallback);
    this.scroller.start();
    document.documentElement.classList.add('gate-open');
    this.gate.open();
  }

  async jump(fragment: string): Promise<void> {
    this.menu.set(false);
    if (this.router.url.split('#')[0] !== '/') {
      await this.router.navigateByUrl('/');
      await new Promise((r) => window.setTimeout(r, 120));
    }
    if (!this.scroller.scrollToId(fragment)) {
      window.setTimeout(() => this.scroller.scrollToId(fragment), 240);
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.stopScroll?.();
    if (this.onKey) document.removeEventListener('keydown', this.onKey);
    window.clearTimeout(this.fallback);
    this.scroller.stop();
  }
}
