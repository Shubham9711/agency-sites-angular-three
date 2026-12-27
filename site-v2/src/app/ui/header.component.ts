import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { WordmarkComponent } from './wordmark.component';
import { STATIONS } from '../data/story';
import { NAV } from '../data/site';

/** Nocturne header: the mark, the seven pillars, and one action. */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, WordmarkComponent],
  template: `
    <header class="sticky top-0 z-50 border-b hairline bg-night/80 backdrop-blur-xl">
      <div class="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-4 md:px-10">
        <a [routerLink]="['/']" class="shrink-0" aria-label="Northwind Advisory, home">
          <app-wordmark [dark]="true" />
        </a>

        <nav aria-label="Main" class="hidden items-center gap-8 lg:flex">
          <div class="relative">
            <button
              type="button"
              id="hdr-services-btn"
              [attr.aria-expanded]="services()"
              aria-controls="hdr-services"
              (click)="services.set(!services())"
              class="mono flex items-center gap-2 text-[10px] text-cream/70 transition hover:text-cream"
            >
              Services
              <span
                aria-hidden="true"
                class="inline-block text-[8px] transition-transform duration-300"
                [style.transform]="services() ? 'rotate(180deg)' : null"
                >&#9660;</span
              >
            </button>

            @if (services()) {
              <div
                id="hdr-services"
                class="lantern-glass absolute left-1/2 top-full z-50 mt-4 w-[26rem] -translate-x-1/2 rounded-2xl p-3"
              >
                <ul>
                  @for (st of stations; track st.slug) {
                    <li>
                      <a
                        [routerLink]="['/services', st.slug]"
                        class="flex items-baseline gap-4 rounded-xl px-4 py-3 transition hover:bg-cream/10"
                      >
                        <span class="mono text-[9px]" [style.color]="st.accent">{{ st.n }}</span>
                        <span>
                          <span class="block font-serif text-lg leading-tight text-cream">{{ st.chapter }}</span>
                          <span class="mono mt-1 block text-[9px] text-cream/50">{{ st.pillar }}</span>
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
              class="mono text-[10px] text-cream/70 transition hover:text-cream"
              >{{ n.label }}</a
            >
          }
        </nav>

        <div class="flex items-center gap-3">
          <a
            [routerLink]="['/']"
            fragment="contact"
            class="mono hidden rounded-full bg-glow px-5 py-2.5 text-[10px] font-semibold text-night transition hover:bg-cream sm:inline-block"
            >Book a call</a
          >
          <button
            type="button"
            id="hdr-menu-btn"
            [attr.aria-expanded]="menu()"
            aria-controls="hdr-menu"
            (click)="menu.set(!menu())"
            class="mono rounded-full border hairline px-4 py-2.5 text-[10px] text-cream transition hover:border-glow lg:hidden"
          >
            {{ menu() ? 'Close' : 'Menu' }}
          </button>
        </div>
      </div>

      @if (menu()) {
        <div id="hdr-menu" class="border-t hairline bg-night/95 lg:hidden">
          <nav aria-label="All sections" class="mx-auto max-w-[1400px] px-6 py-8 md:px-10">
            <h2 class="mono text-[9px] text-cream/40">The seven pillars</h2>
            <ul class="mt-4">
              @for (st of stations; track st.slug) {
                <li class="border-b hairline">
                  <a [routerLink]="['/services', st.slug]" class="flex items-baseline gap-4 py-4">
                    <span class="mono text-[9px]" [style.color]="st.accent">{{ st.n }}</span>
                    <span>
                      <span class="block font-serif text-xl leading-tight text-cream">{{ st.chapter }}</span>
                      <span class="mono mt-1 block text-[9px] text-cream/50">{{ st.pillar }}</span>
                    </span>
                  </a>
                </li>
              }
            </ul>

            <h2 class="mono mt-8 text-[9px] text-cream/40">Elsewhere on this page</h2>
            <ul class="mt-4 flex flex-wrap gap-2">
              @for (n of nav; track n.fragment) {
                <li>
                  <a
                    [routerLink]="['/']"
                    [fragment]="n.fragment"
                    class="mono inline-block rounded-full border hairline px-4 py-2 text-[10px] text-cream/80"
                    >{{ n.label }}</a
                  >
                </li>
              }
            </ul>

            <a
              [routerLink]="['/']"
              fragment="contact"
              class="mono mt-8 inline-block rounded-full bg-glow px-6 py-3 text-[10px] font-semibold text-night"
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
