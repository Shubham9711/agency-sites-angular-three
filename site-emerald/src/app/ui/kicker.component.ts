import { Component, input } from '@angular/core';

/**
 * Section mark: a large serif numeral against a wide-tracked label, over a
 * brass rule. The navy design used a boxed mono chip here; this is the same
 * information set as a masthead instead.
 */
@Component({
  selector: 'app-kicker',
  standalone: true,
  template: `
    <div class="inline-flex flex-col gap-2">
      <span class="flex items-baseline gap-4" [style.color]="color()">
        <span class="marginal text-[2.6rem] leading-none opacity-80">{{ n() }}</span>
        <span class="label text-[10px]">{{ label() }}</span>
      </span>
      <span aria-hidden="true" class="rule-heavy w-full min-w-[12rem]"></span>
    </div>
  `,
})
export class KickerComponent {
  n = input.required<string>();
  label = input.required<string>();
  color = input('#c8a469');
}
