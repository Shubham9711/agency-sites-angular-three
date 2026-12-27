import { AfterViewInit, Component, ElementRef, OnDestroy, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { animate, inView, stagger } from 'motion';
import { reducedMotion } from '../core/media';

export type HeadingLine = { text: string; em?: boolean };

/**
 * Word-by-word masked reveal. `em` lines render as accent-colour serif italic.
 * Emits a real h1/h2/h3 element rather than role="heading", so crawlers that
 * ignore ARIA still see the document outline.
 */
@Component({
  selector: 'app-split-heading',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    @switch (level()) {
      @case (1) {
        <h1 [attr.id]="headingId()" [class]="cls()"><ng-container [ngTemplateOutlet]="body" /></h1>
      }
      @case (3) {
        <h3 [attr.id]="headingId()" [class]="cls()"><ng-container [ngTemplateOutlet]="body" /></h3>
      }
      @default {
        <h2 [attr.id]="headingId()" [class]="cls()"><ng-container [ngTemplateOutlet]="body" /></h2>
      }
    }

    <ng-template #body>
      @for (line of lines(); track $index) {
        <span class="block">
          @for (w of words(line.text); track $index) {
            <span class="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span
                class="sw inline-block pr-[0.08em]"
                [class]="line.em ? 'font-serif italic' : ''"
                [style.color]="line.em ? accent() : null"
                >{{ w }}</span
              >
            </span>
            &ngsp;
          }
        </span>
      }
    </ng-template>
  `,
  styles: [':host{display:block} h1,h2,h3{margin:0}'],
})
export class SplitHeadingComponent implements AfterViewInit, OnDestroy {
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  lines = input.required<HeadingLine[]>();
  cls = input('');
  accent = input('#c8a469');
  level = input(2);
  headingId = input<string | null>(null);
  words = (t: string) => t.split(' ').filter(Boolean);
  private stop?: () => void;
  private guard = 0;

  ngAfterViewInit() {
    if (reducedMotion()) return;
    const spans = Array.from(this.host.querySelectorAll<HTMLElement>('.sw'));
    spans.forEach((s) => {
      s.style.opacity = '0';
      s.style.transform = 'translateY(110%) rotateX(-60deg)';
    });

    const run = () => {
      this.clearGuard();
      animate(
        spans,
        { opacity: [0, 1], transform: ['translateY(110%) rotateX(-60deg)', 'translateY(0%) rotateX(0deg)'] },
        { duration: 0.8, delay: stagger(0.07), ease: [0.16, 1, 0.3, 1] },
      );
    };

    // A heading already on screen animates at once: waiting on an intersection
    // that has already fired is how a hero ends up blank.
    if (this.onScreen()) {
      requestAnimationFrame(run);
      return;
    }
    this.stop = inView(this.host, run, { amount: 0.4 }) as () => void;
    this.guard = window.setTimeout(() => {
      if (this.onScreen()) run();
    }, 2000);
  }

  private onScreen() {
    const r = this.host.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0 && r.height > 0;
  }

  private clearGuard() {
    if (this.guard) {
      clearTimeout(this.guard);
      this.guard = 0;
    }
  }

  ngOnDestroy() {
    this.clearGuard();
    this.stop?.();
  }
}
