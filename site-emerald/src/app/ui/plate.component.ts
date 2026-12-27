import { Component, computed, input } from '@angular/core';
import { StationImage } from '../data/story';

/**
 * A photographic plate, graded so it belongs to the After Hours palette
 * instead of sitting on top of it.
 *
 * The treatment is filmic rather than the navy design's duotone: the
 * photograph keeps its own colour, pulled down in saturation and exposure and
 * warmed, then a soft-light pool of the room's accent is laid over the top
 * corner like lamplight, a multiplied emerald wash sinks the shadows into the
 * page, and a warm screen pass lifts the highlights back. Nothing is flattened
 * to luminance, so skin, brass and wood still read as themselves.
 *
 * Sizing: the plate sets its own aspect ratio from the intrinsic size of the
 * served file, so `object-cover` never actually crops anything. Give the host
 * a width and let it find its own height. That is deliberate - the client
 * reported an image "cutting", and the fix is to stop asking a 3:2 photograph
 * to fill a box that is not 3:2.
 */
@Component({
  selector: 'app-plate',
  standalone: true,
  template: `
    <figure
      class="relative m-0 overflow-hidden"
      [style.aspectRatio]="ratio()"
      [style.boxShadow]="ring()"
    >
      <img
        [src]="image().src"
        [alt]="image().alt"
        [attr.width]="image().w"
        [attr.height]="image().h"
        [attr.loading]="eager() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="eager() ? 'high' : null"
        decoding="async"
        class="absolute inset-0 block h-full w-full object-cover object-center"
        [style.filter]="grade()"
      />

      <!-- Lamplight: the room's accent falling across the top corner. -->
      <span
        aria-hidden="true"
        class="absolute inset-0"
        [style.background]="lamp()"
        [style.mixBlendMode]="'soft-light'"
      ></span>

      <!-- Emerald depth: multiplied, so the shadows join the page. -->
      <span
        aria-hidden="true"
        class="absolute inset-0"
        [style.background]="depth()"
        [style.mixBlendMode]="'multiply'"
      ></span>

      <!-- Warm highlight recovered at the top, so the grade is not just dark. -->
      <span
        aria-hidden="true"
        class="absolute inset-0"
        style="background: linear-gradient(180deg, rgba(240,184,96,0.1), transparent 46%)"
        [style.mixBlendMode]="'screen'"
      ></span>

      <!-- Sink for the credit line. -->
      <span aria-hidden="true" class="absolute inset-0" [style.background]="sink()"></span>

      <!-- Empty layer so .grain and .vignette render over the photograph. -->
      <span aria-hidden="true" class="vignette grain absolute inset-0"></span>

      @if (n()) {
        <span
          aria-hidden="true"
          class="marginal absolute left-5 top-4 text-[clamp(2.5rem,4vw,4rem)] text-cream/25"
          >{{ n() }}</span
        >
      }

      <!-- A brass tick in the corner: the plate is a printed object. -->
      <span
        aria-hidden="true"
        class="absolute bottom-0 left-0 h-[2px] w-16"
        [style.background]="accent()"
      ></span>

      <figcaption class="absolute inset-x-0 bottom-0 px-5 pb-3 pt-12 text-right">
        <span class="font-mono text-[9px] leading-relaxed tracking-wide text-cream/55">{{
          image().credit
        }}</span>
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
  /** The room's accent; drives the lamp pool and the edge. */
  accent = input('#c8a469');
  /** Optional room numeral, set in the corner like a plate number. */
  n = input('');
  /** Above the fold: skip lazy loading so the hero plate is not a late pop. */
  eager = input(false);

  /** Intrinsic ratio of the served file, so the plate never crops its subject. */
  protected ratio = computed(() => `${this.image().w} / ${this.image().h}`);

  protected grade = computed(() => 'saturate(0.58) contrast(1.12) brightness(0.74) sepia(0.26)');

  protected lamp = computed(
    () => `radial-gradient(62% 58% at 24% 16%, ${this.accent()}59, transparent 72%)`,
  );

  protected depth = computed(
    () => 'linear-gradient(196deg, rgba(12,31,25,0.3) 0%, rgba(3,11,9,0.86) 100%)',
  );

  protected sink = computed(
    () => 'linear-gradient(to top, rgba(3,11,9,0.92) 0%, rgba(3,11,9,0) 38%)',
  );

  protected ring = computed(
    () =>
      `inset 0 0 0 1px ${this.accent()}3d, inset 0 0 0 2px rgba(242,234,220,0.05),` +
      ' 0 40px 90px -50px rgba(0,0,0,0.95)',
  );
}
