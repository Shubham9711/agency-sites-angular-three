import { Component, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ServiceBodyComponent } from '../ui/service-body.component';
import { getService } from '../data/services';

/** One routed page per pillar. The slug arrives via component-input-binding. */
@Component({
  selector: 'app-service-page',
  standalone: true,
  imports: [ServiceBodyComponent],
  template: `
    @if (s(); as svc) {
      <div class="enter-fade"><app-service-body [service]="svc" /></div>
    }
  `,
  styles: [
    `
      .enter-fade {
        animation: pageIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      @keyframes pageIn {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .enter-fade {
          animation: none;
        }
      }
    `,
  ],
})
export class ServicePage {
  slug = input<string>();

  private router = inject(Router);
  private title = inject(Title);
  private meta = inject(Meta);

  protected s = computed(() => getService(this.slug() ?? ''));

  constructor() {
    effect(() => {
      const s = this.s();
      if (!s) {
        // Unknown pillar: send them home rather than show an empty shell.
        if (this.slug() !== undefined) this.router.navigateByUrl('/');
        return;
      }
      this.title.setTitle(`${s.metaTitle} | Northwind Advisory`);
      this.meta.updateTag({ name: 'description', content: s.standfirst });
    });
  }
}
