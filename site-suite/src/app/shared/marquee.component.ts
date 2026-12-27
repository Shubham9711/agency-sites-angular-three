import { Component, input } from '@angular/core';

/**
 * A marquee of true things. No logo wall: the firm has no published client
 * work, so the band runs the seven pillars, the regions and the industries.
 */
@Component({
  selector: 'app-marquee',
  standalone: true,
  template: `
    <div class="marquee" [class.marquee-reverse]="reverse()">
      <div class="marquee-track">
        <ul class="marquee-item" [attr.aria-label]="label()">
          @for (item of items(); track item) {
            <li class="flex items-center gap-1.5">
              <span class="marquee-dot" aria-hidden="true"></span>
              <span>{{ item }}</span>
            </li>
          }
        </ul>
        <ul class="marquee-item" aria-hidden="true">
          @for (item of items(); track item) {
            <li class="flex items-center gap-1.5">
              <span class="marquee-dot"></span>
              <span>{{ item }}</span>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class MarqueeComponent {
  items = input.required<readonly string[]>();
  label = input('');
  reverse = input(false);
}
