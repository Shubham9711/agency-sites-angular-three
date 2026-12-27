import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../core/reveal.directive';
import { EMAIL } from '../data/site';

/** A closing CTA band. The accent surface, used once or twice per page. */
@Component({
  selector: 'app-cta-band',
  standalone: true,
  imports: [RouterLink, RevealDirective],
  template: `
    <section class="shell py-14 md:py-24">
      <div class="relative overflow-hidden rounded-[26px] border border-ember/25 bg-ember-tint p-7 md:p-14" appReveal>
        <span class="glow glow-ember -right-16 -top-20 h-64 w-64" aria-hidden="true"></span>
        <div class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-2xl">
            <p class="eyebrow">{{ kicker() }}</p>
            <h2 class="mt-4 text-[clamp(1.85rem,4.6vw,3.1rem)]">
              {{ titleA() }} <span class="text-ember-300">{{ titleB() }}</span>
            </h2>
            <p class="lede mt-4">{{ body() }}</p>
          </div>
          <div class="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a class="btn btn-primary" routerLink="/" fragment="contact">{{ cta() }}</a>
            <a class="btn btn-ghost" [href]="mailto">Email us directly</a>
          </div>
        </div>
        @if (footnote()) {
          <p class="quiet relative mt-7 border-t border-ember/20 pt-5">{{ footnote() }}</p>
        }
      </div>
    </section>
  `,
})
export class CtaBandComponent {
  kicker = input('Next step');
  titleA = input.required<string>();
  titleB = input('');
  body = input.required<string>();
  cta = input('Start a conversation');
  footnote = input('');

  protected readonly mailto = `mailto:${EMAIL}`;
}
