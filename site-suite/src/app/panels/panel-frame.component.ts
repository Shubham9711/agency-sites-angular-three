import { Component, input } from '@angular/core';

/**
 * The chrome every illustrative panel sits in: a window bar, the body, and a
 * permanent disclosure strip. The strip is not optional and not hoverable -
 * it is always on screen, in the panel, in legible type.
 */
@Component({
  selector: 'app-panel-frame',
  standalone: true,
  template: `
    <figure class="pnl h-full">
      <div class="pnl-chrome">
        <span class="pnl-dots" aria-hidden="true"><span></span><span></span><span></span></span>
        <span class="pnl-title">{{ title() }}</span>
        @if (tag()) {
          <span class="pill pill-flat ml-auto">{{ tag() }}</span>
        }
      </div>
      <div class="pnl-body">
        <ng-content />
      </div>
      <figcaption class="pnl-note">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2" />
          <path d="M12 11v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="12" cy="7.4" r="1.3" fill="currentColor" />
        </svg>
        <span>Illustrative example &mdash; not client data</span>
      </figcaption>
    </figure>
  `,
})
export class PanelFrameComponent {
  title = input.required<string>();
  tag = input('');
}
