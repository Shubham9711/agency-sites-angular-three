import { Component, input } from '@angular/core';

/**
 * Northwind mark. Deliberately abstract: a K built from a stem and an angled
 * path meeting at a node - a branch point, a decision, a signal splitting.
 * No fruit: NORTHWIND reads as the firm's name and nothing else.
 */
@Component({
  selector: 'app-wordmark',
  standalone: true,
  template: `
    <span class="group inline-flex items-center gap-3.5">
      <svg aria-hidden="true" viewBox="0 0 32 32" class="h-11 w-11 shrink-0">
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="9"
          [attr.fill]="dark() ? 'rgba(238,241,255,0.05)' : 'rgba(11,16,32,0.04)'"
          [attr.stroke]="dark() ? 'rgba(238,241,255,0.18)' : 'rgba(11,16,32,0.16)'"
          stroke-width="1"
        />
        <g
          fill="none"
          [attr.stroke]="dark() ? '#eef1ff' : '#0b1020'"
          stroke-width="2.1"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M10 8 V24" />
          <path class="transition-transform duration-500 group-hover:translate-x-[1.5px]" d="M23 8 L14.5 16 L23 24" />
        </g>
        <circle
          cx="14.5"
          cy="16"
          r="2.9"
          [attr.fill]="dark() ? '#0b1020' : '#eef1ff'"
          [attr.stroke]="accent()"
          stroke-width="2.1"
        />
      </svg>
      <span class="flex flex-col leading-none">
        <span class="text-xl font-semibold leading-none tracking-[0.02em]" [class]="dark() ? 'text-cream' : 'text-night'"
          >NORTHWIND<span [style.color]="accent()">DS</span></span
        >
        <span class="mono mt-1.5 text-[9px]" [class]="dark() ? 'text-cream/55' : 'text-night/60'">consulting</span>
      </span>
    </span>
  `,
})
export class WordmarkComponent {
  dark = input(false);
  accent = input('#6c5cff');
}
