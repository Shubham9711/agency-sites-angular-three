import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { WordmarkComponent } from './wordmark.component';
import { STATIONS } from '../data/story';
import { NAV } from '../data/site';

/**
 * After Hours header: the mark, the seven rooms behind one disclosure, the
 * page sections, and one action. It is sticky rather than fixed, so nothing
 * on the page - a photographic plate least of all - is ever hidden under it.
 *
 * "Services" appears once, as the disclosure. The section links beside it are
 * the page's own anchors and do not repeat it.
 */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, WordmarkComponent],
  template: `
    <header class="sticky top-0 z-50 bg-night/85 backdrop-blur-xl">
      <div class="mx-auto flex max-w-[1560px] items-center justify-between gap-6 px-6 py-5 md:px-12">
        <a [routerLink]="['/']" class="shrink-0" aria-label="Northwind Advisory, home">
          <app-wordmark [dark]="true" />
        </a>

        <nav aria-label="Main" class="hidden items-center gap-10 lg:flex">
          <div class="relative">
            <button
              type="button"
              id="hdr-services-btn"
              [attr.aria-expanded]="services()"
              aria-controls="hdr-services"
              (click)="services.set(!services())"
              class="label flex items-center gap-2 text-[10px] text-cream/70 transition hover:text-cream"
            >
              Services
              <span
                aria-hidden="true"
                class="inline-block text-[7px] transition-transform duration-300"
                [style.transform]="services() ? 'rotate(180deg)' : null"
                >&#9660;</span
              >
            </button>

            @if (services()) {
              <div
                id="hdr-services"
                class="lantern-glass absolute left-1/2 top-full z-50 mt-5 w-[28rem] -translate-x-1/2 p-2"
              >
                <ul>
                  @for (st of stations; track st.slug) {
                    <li>
                      <a
                        [routerLink]="['/services', st.slug]"
                        class="flex items-baseline gap-5 border-b border-cream/5 px-4 py-3 transition hover:bg-cream/8"
                      >
                        <span class="marginal text-[1.4rem] opacity-70" [style.color]="st.accent">{{ st.n }}</span>
                        <span>
                          <span class="block font-serif text-lg leading-tight text-cream">{{ st.chapter }}</span>
                          <span class="label mt-1 block text-[8px] text-cream/45">{{ st.pillar }}</span>
                        </span>
                      </a>
                    </li>
                  }
                </ul>
              </div>
            }
          </div>

          @for (n of nav; track n.fragment) {
            <a
              [routerLink]="['/']"
              [fragment]="n.fragment"
              class="label text-[10px] text-cream/70 transition hover:text-cream"
              >{{ n.label }}</a
            >
          }
        </nav>

        <div class="flex items-center gap-3">
          <a
            [routerLink]="['/']"
            fragment="contact"
            class="label hidden bg-glow px-6 py-3 text-[9px] text-night transition hover:bg-lantern sm:inline-block"
            >Book a call</a
          >
          <button
            type="button"
            id="hdr-menu-btn"
            [attr.aria-expanded]="menu()"
            aria-controls="hdr-menu"
            (click)="menu.set(!menu())"
            class="label border border-cream/20 px-4 py-3 text-[9px] text-cream transition hover:border-glow lg:hidden"
          >
            {{ menu() ? 'Close' : 'Menu' }}
          </button>
        </div>
      </div>

      <div aria-hidden="true" class="rule"></div>

      @if (menu()) {
        <div id="hdr-menu" class="border-t hairline bg-night/97 lg:hidden">
          <nav aria-label="All sections" class="mx-auto max-w-[1560px] px-6 py-8 md:px-12">
            <h2 class="label text-[9px] text-cream/40">The seven rooms</h2>
            <ul class="mt-5">
              @for (st of stations; track st.slug) {
                <li class="border-b hairline">
                  <a [routerLink]="['/services', st.slug]" class="flex items-baseline gap-5 py-4">
                    <span class="marginal text-[1.5rem] opacity-70" [style.color]="st.accent">{{ st.n }}</span>
                    <span>
                      <span class="block font-serif text-xl leading-tight text-cream">{{ st.chapter }}</span>
                      <span class="label mt-1 block text-[8px] text-cream/45">{{ st.pillar }}</span>
                    </span>
                  </a>
                </li>
              }
            </ul>

            <h2 class="label mt-10 text-[9px] text-cream/40">Elsewhere on this page</h2>
            <ul class="mt-5 flex flex-wrap gap-2">
              @for (n of nav; track n.fragment) {
                <li>
                  <a
                    [routerLink]="['/']"
                    [fragment]="n.fragment"
                    class="label inline-block border hairline px-4 py-2.5 text-[9px] text-cream/80"
                    >{{ n.label }}</a
                  >
                </li>
              }
            </ul>

            <a
              [routerLink]="['/']"
              fragment="contact"
              class="label mt-10 inline-block bg-glow px-7 py-3.5 text-[9px] text-night"
              >Book a call</a
            >
          </nav>
        </div>
      }
    </header>
  `,
})
export class HeaderComponent {
  protected stations = STATIONS;
  protected nav = NAV;
  protected services = signal(false);
  protected menu = signal(false);

  constructor() {
    const sub = inject(Router)
      .events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.close());
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }

  @HostListener('document:keydown.escape')
  protected onEscape() {
    if (!this.services() && !this.menu()) return;
    const back = this.services() ? 'hdr-services-btn' : 'hdr-menu-btn';
    this.close();
    document.getElementById(back)?.focus();
  }

  @HostListener('document:click', ['$event'])
  protected onClick(e: MouseEvent) {
    if (!this.services()) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest('#hdr-services') || t?.closest('#hdr-services-btn')) return;
    this.services.set(false);
  }

  private close() {
    this.services.set(false);
    this.menu.set(false);
  }
}
