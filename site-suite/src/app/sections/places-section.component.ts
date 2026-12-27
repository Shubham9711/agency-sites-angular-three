import { Component } from '@angular/core';
import { RevealDirective } from '../core/reveal.directive';
import { STATIONS } from '../data/story';

/**
 * Three photographs of the kinds of room the work happens in. Stock
 * photography, not client sites, and each one carries its credit in place as
 * the Pexels licence requires.
 */
@Component({
  selector: 'app-places-section',
  standalone: true,
  imports: [RevealDirective],
  template: `
    <section class="shell py-10 md:py-16">
      <div class="max-w-2xl" appReveal>
        <p class="eyebrow">Where the work happens</p>
        <h2 class="mt-5 text-[clamp(1.8rem,4.2vw,2.7rem)]">
          Three of the rooms,
          <span class="serifline text-ember-300">photographed by other people.</span>
        </h2>
        <p class="lede mt-5">
          These are stock photographs of the kind of room each pillar lives in, not pictures of our clients. Credits
          are printed under each one.
        </p>
      </div>

      <ul class="mt-9 grid gap-4 md:mt-12 md:grid-cols-3">
        @for (s of places; track s.slug) {
          <li appReveal="{{ $index * 70 }}">
            @if (s.image) {
              <figure>
                <div class="photo-frame aspect-[3/2]">
                  <img [src]="s.image.src" [alt]="s.image.alt" width="1200" height="800" loading="lazy" decoding="async" />
                </div>
                <figcaption class="mt-3">
                  <p class="mono text-[10px] text-ember">{{ s.chapter }}</p>
                  <p class="lede mt-2 text-[0.9375rem]">{{ s.line }}</p>
                  <p class="photo-credit mt-3">{{ s.image.credit }}</p>
                </figcaption>
              </figure>
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export class PlacesSectionComponent {
  protected readonly places = STATIONS.filter((s) =>
    ['ai-education', 'data-science-engineering', 'amc-digital-products'].includes(s.slug),
  );
}
