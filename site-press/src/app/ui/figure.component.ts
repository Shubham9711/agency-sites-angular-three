import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import type { StationImage } from "../data/story";

/**
 * Every photograph on the site goes through here, which guarantees three
 * things at once: the frame's aspect-ratio always equals the file's own pixel
 * ratio (so object-cover has nothing to crop), width/height are always on the
 * element (so nothing shifts while it loads), and the Pexels credit is always
 * rendered, because the licence requires attribution.
 */
@Component({
  selector: "app-figure",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="m-0">
      <div class="photo-frame" [style.aspect-ratio]="ratio()">
        <img
          [src]="image().src"
          [alt]="image().alt"
          [width]="image().w"
          [height]="image().h"
          [attr.loading]="priority() ? 'eager' : 'lazy'"
          [attr.fetchpriority]="priority() ? 'high' : 'auto'"
          decoding="async"
          [attr.srcset]="srcset()"
          [attr.sizes]="sizes()"
        />
      </div>
      <figcaption class="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        @if (caption()) {
          <span class="figcaption flex-1 min-w-[12rem]">{{ caption() }}</span>
        }
        <span class="figcredit">{{ image().credit }}</span>
      </figcaption>
    </figure>
  `,
})
export class FigureComponent {
  readonly image = input.required<StationImage>();
  readonly caption = input<string | undefined>(undefined);
  /** Set on the single above-the-fold lead image only. */
  readonly priority = input(false);
  readonly sizes = input("(min-width: 1280px) 60vw, 100vw");

  protected readonly ratio = computed(() => {
    const i = this.image();
    return `${i.w} / ${i.h}`;
  });

  /**
   * Pexels serves any width from the same verified photo id via ?w=. The 600
   * and 900 variants of every image used on this site were fetched and checked
   * (HTTP 200, image/jpeg, correct pixel width) before this was switched on, so
   * a phone downloads roughly a third of the bytes a desktop does.
   */
  protected readonly srcset = computed(() => {
    const src = this.image().src;
    if (!src.includes("w=1200")) return null;
    return [600, 900, 1200].map((w) => `${src.replace("w=1200", `w=${w}`)} ${w}w`).join(", ");
  });
}
