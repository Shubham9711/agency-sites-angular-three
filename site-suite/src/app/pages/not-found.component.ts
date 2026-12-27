import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../core/seo.service';
import { SERVICES } from '../data/services';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="shell flex min-h-[78vh] flex-col justify-center py-24">
      <p class="eyebrow">404</p>
      <h1 class="mt-5 text-[clamp(2.2rem,6vw,3.6rem)]">There is nothing at this address.</h1>
      <p class="lede mt-5">Try the home page, or go straight to one of the seven pillars.</p>
      <div class="mt-8 flex flex-wrap gap-2">
        <a class="btn btn-primary" routerLink="/">Back to home</a>
      </div>
      <ul class="mt-6 flex flex-wrap gap-2">
        @for (s of services; track s.slug) {
          <li>
            <a class="btn btn-sm btn-ghost" [routerLink]="['/services', s.slug]">{{ s.cardTitle }}</a>
          </li>
        }
      </ul>
    </section>
  `,
})
export class NotFoundComponent implements OnInit {
  protected readonly services = SERVICES;
  private seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.set('Page not found - Northwind Advisory', 'This page does not exist.');
  }
}
