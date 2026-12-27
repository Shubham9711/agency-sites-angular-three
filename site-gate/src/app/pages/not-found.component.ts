import { Component, OnInit, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../data/services';
import { TAGLINE } from '../data/site';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="relative z-10 flex min-h-[100svh] items-center bg-void">
      <div class="shell py-32">
        <p class="machine">[&nbsp;404&nbsp;] No such room</p>
        <h1 class="display mt-9 max-w-3xl text-[clamp(2.5rem,8vw,6.5rem)] text-bone">
          That door does not open onto anything.
        </h1>
        <p class="mt-8 max-w-md text-[0.9375rem] leading-relaxed text-haze">
          The address you tried is not part of this site. The seven pillars are below, or go back to the
          front.
        </p>

        <div class="mt-10 flex flex-wrap gap-3">
          <a class="btn btn-signal" routerLink="/" data-magnet data-cursor="Home">
            <span class="magnet-inner">Back to the front</span>
          </a>
        </div>

        <ul class="rule-t mt-16">
          @for (s of services; track s.slug) {
            <li class="rule-b">
              <a
                class="pillar flex flex-wrap items-baseline gap-x-6 gap-y-2 px-1 py-5 md:px-4"
                [routerLink]="['/services', s.slug]"
                data-cursor="Open"
              >
                <span class="machine w-8 tabular-nums">{{ s.index }}</span>
                <span class="text-[1.0625rem] text-bone">{{ s.cardTitle }}</span>
                <span class="machine ml-auto text-smoke">{{ s.label }}</span>
              </a>
            </li>
          }
        </ul>

        <p class="machine mt-14">{{ tagline }}</p>
      </div>
    </section>
  `,
})
export class NotFoundComponent implements OnInit {
  readonly services = SERVICES;
  readonly tagline = TAGLINE;
  private readonly titleSvc = inject(Title);

  ngOnInit(): void {
    this.titleSvc.setTitle('Not found - Northwind DS Consulting');
  }
}
