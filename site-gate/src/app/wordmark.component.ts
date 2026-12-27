import { Component, input } from '@angular/core';

/**
 * Northwind mark. Deliberately abstract: a K built from a stem and an angled
 * path meeting at a node - a branch point, a decision, a signal splitting.
 * No fruit, no leaf, no seed: NORTHWIND reads as the firm's name and nothing else.
 *
 * Geometry is unchanged from the canonical mark; only the palette is this
 * build's monochrome, with the single accent on the node.
 */
@Component({
  selector: 'app-wordmark',
  standalone: true,
  template: `
    <span class="group inline-flex items-center" [class]="gap()">
      <svg aria-hidden="true" viewBox="0 0 32 32" [attr.class]="size()">
        <g
          fill="none"
          stroke="currentColor"
          stroke-width="2.1"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M10 8 V24" />
          <path
            class="transition-transform duration-500 group-hover:translate-x-[1.5px]"
            d="M23 8 L14.5 16 L23 24"
          />
        </g>
        <circle cx="14.5" cy="16" r="2.9" fill="#070707" stroke="#ff5a1f" stroke-width="2.1" />
      </svg>
      @if (showText()) {
        <span class="flex flex-col leading-none">
          <span class="text-[0.9375rem] font-medium leading-none tracking-[0.16em] uppercase"
            >Northwind&nbsp;DS</span
          >
          <span class="machine mt-1.5 text-[0.5rem]">Consulting</span>
        </span>
      }
    </span>
  `,
})
export class WordmarkComponent {
  showText = input(true);
  size = input('h-9 w-9 shrink-0');
  gap = input('gap-3');
}
