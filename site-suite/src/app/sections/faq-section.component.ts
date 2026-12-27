import { Component, input, signal } from '@angular/core';
import { RevealDirective } from '../core/reveal.directive';

/** An accordion of real questions. Buttons, not divs. */
@Component({
  selector: 'app-faq-section',
  standalone: true,
  imports: [RevealDirective],
  template: `
    <section class="shell py-16 md:py-26">
      <div class="grid gap-9 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-4" appReveal>
          <p class="eyebrow">{{ kicker() }}</p>
          <h2 class="mt-5 text-[clamp(1.8rem,4.2vw,2.7rem)]">{{ heading() }}</h2>
        </div>
        <div class="lg:col-span-8" appReveal="70">
          <ul>
            @for (f of items(); track f.q) {
              <li class="acc-item" [class.acc-open]="open() === f.q">
                <h3>
                  <button
                    type="button"
                    class="acc-btn"
                    [attr.aria-expanded]="open() === f.q"
                    [attr.aria-controls]="id() + '-' + $index"
                    (click)="toggle(f.q)"
                  >
                    <span>{{ f.q }}</span>
                    <span class="acc-sign" aria-hidden="true">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                      </svg>
                    </span>
                  </button>
                </h3>
                @if (open() === f.q) {
                  <div class="acc-panel" [id]="id() + '-' + $index">{{ f.a }}</div>
                }
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class FaqSectionComponent {
  items = input.required<ReadonlyArray<{ q: string; a: string }>>();
  kicker = input('Questions');
  heading = input('The things people ask first.');
  id = input('faq');

  protected open = signal('');

  protected toggle(q: string): void {
    this.open.set(this.open() === q ? '' : q);
  }
}
