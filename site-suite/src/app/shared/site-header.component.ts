import { Component, HostListener, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NAV } from '../data/site';
import { WordmarkComponent } from '../wordmark.component';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, WordmarkComponent],
  template: `
    <header class="site-header" [class.site-header-solid]="solid()">
      <div class="shell flex h-[72px] items-center gap-3">
        <a routerLink="/" class="shrink-0" aria-label="Northwind Advisory, home">
          <app-wordmark [dark]="true" accent="#ff5a2b" />
        </a>

        <nav class="ml-auto hidden items-center gap-1 lg:flex" aria-label="Page sections">
          @for (item of nav; track item.fragment) {
            <a class="nav-link" routerLink="/" [fragment]="item.fragment">{{ item.label }}</a>
          }
        </nav>

        <a class="btn btn-sm btn-primary ml-auto hidden xs:inline-flex lg:ml-3" routerLink="/" fragment="contact">
          Book a consult
        </a>

        <button
          type="button"
          class="btn btn-sm btn-ghost ml-auto px-3 xs:ml-0 lg:hidden"
          [attr.aria-expanded]="open()"
          aria-controls="mobile-nav"
          (click)="open.set(!open())"
        >
          <span class="sr-only-text">{{ open() ? 'Close menu' : 'Open menu' }}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            @if (open()) {
              <path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            } @else {
              <path d="M3 7h18 M3 12h18 M3 17h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            }
          </svg>
        </button>
      </div>

      @if (open()) {
        <nav id="mobile-nav" class="mobile-sheet lg:hidden" aria-label="Page sections">
          <div class="shell pb-5 pt-1">
            <ul>
              @for (item of nav; track item.fragment) {
                <li>
                  <a class="mobile-link" routerLink="/" [fragment]="item.fragment" (click)="open.set(false)">{{
                    item.label
                  }}</a>
                </li>
              }
              <li>
                <a class="mobile-link" routerLink="/" fragment="contact" (click)="open.set(false)">Contact</a>
              </li>
            </ul>
            <a class="btn btn-primary mt-5 w-full" routerLink="/" fragment="contact" (click)="open.set(false)">
              Book a consult
            </a>
          </div>
        </nav>
      }
    </header>
  `,
})
export class SiteHeaderComponent {
  protected readonly nav = NAV;
  protected open = signal(false);
  protected solid = signal(false);

  constructor() {
    this.solid.set(typeof window !== 'undefined' && window.scrollY > 24);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.solid.set(window.scrollY > 24);
  }
}
