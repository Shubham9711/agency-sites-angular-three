import { Component, computed, input } from '@angular/core';
import { StationImage } from '../data/story';

/**
 * A photographic plate, treated so it belongs to the night palette instead of
 * sitting on top of it.
 *
 * The photograph is flattened to luminance, then re-tinted through a
 * `mix-blend-mode: color` wash that runs from the room's accent into `night`.
 * A second wash sinks the lower edge so the credit stays legible, and the
 * shared `.vignette` / `.grain` utilities are applied over the top on an empty
 * layer (their pseudo-elements have to sit above the image, not behind it).
 *
 * Sizing is the caller's job: give the host a box (`absolute inset-0`, or
 * `relative aspect-[3/2] w-full`) and the plate fills it with `object-cover`.
 * The `width`/`height` attributes carry the intrinsic ratio of the served file
 * so nothing reflows if the CSS box is ever left to the image itself.
 */
@Component({
  selector: 'app-plate',
  standalone: true,
  template: `
    <figure class="absolute inset-0 m-0 overflow-hidden rounded-2xl" [style.boxShadow]="ring()">
      <img
        [src]="image().src"
        [alt]="image().alt"
        [attr.width]="width()"
        [attr.height]="height()"
        loading="lazy"
        decoding="async"
        class="absolute inset-0 block h-full w-full object-cover"
        [style.filter]="'grayscale(1) contrast(1.08) brightness(0.82)'"
      />

      <!-- Duotone: accent hue in, luminance kept from the photograph. -->
      <span
        aria-hidden="true"
        class="absolute inset-0"
        [style.background]="duotone()"
        [style.mixBlendMode]="'color'"
      ></span>

      <!-- Night wash: seats the plate in the page and backs the credit. -->
      <span aria-hidden="true" class="absolute inset-0" [style.background]="sink()"></span>

      <!-- Empty layer so .grain and .vignette render over the photograph. -->
      <span aria-hidden="true" class="vignette grain absolute inset-0"></span>

      @if (n()) {
        <span aria-hidden="true" class="figure absolute left-5 top-3 text-4xl leading-none text-cream/25">{{
          n()
        }}</span>
      }

      <figcaption class="absolute inset-x-0 bottom-0 px-4 pb-3 pt-10 text-right">
        <span class="font-mono text-[9px] leading-relaxed tracking-wide text-cream/55">{{ image().credit }}</span>
      </figcaption>
    </figure>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class PlateComponent {
  image = input.required<StationImage>();
  /** The room's accent; drives the duotone and the inner edge. */
  accent = input('#6c5cff');
  /** Optional room numeral, set in the corner like a plate number. */
  n = input('');
  /** Intrinsic size of the served file. Every plate ships at 1200x800. */
  width = input(1200);
  height = input(800);

  protected duotone = computed(
    () => `linear-gradient(148deg, ${this.accent()} 0%, #2b3366 58%, #0b1020 100%)`,
  );

  protected sink = computed(
    () =>
      'linear-gradient(to top, rgba(11,16,32,0.92) 0%, rgba(11,16,32,0.18) 46%,' +
      ' rgba(11,16,32,0.52) 100%)',
  );

  protected ring = computed(
    () =>
      `inset 0 0 0 1px ${this.accent()}3d, inset 0 0 0 2px rgba(238,241,255,0.06),` +
      ' inset 0 -60px 80px -50px #0b1020, 0 30px 70px -45px rgba(0,0,0,0.9)',
  );
}
