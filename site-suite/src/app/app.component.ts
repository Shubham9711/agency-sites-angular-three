import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SmoothScrollService } from './core/smooth-scroll.service';
import { SiteFooterComponent } from './shared/site-footer.component';
import { SiteHeaderComponent } from './shared/site-header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-site-header />
    <main id="main">
      <router-outlet />
    </main>
    <app-site-footer />
  `,
})
export class AppComponent implements OnInit {
  private scroller = inject(SmoothScrollService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private timer = 0;

  ngOnInit(): void {
    this.scroller.start();

    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        const fragment = this.router.parseUrl(this.router.url).fragment;
        window.clearTimeout(this.timer);
        if (!fragment) {
          this.scroller.scrollTop();
          this.scroller.refresh();
          return;
        }
        // Give the incoming route a frame to lay out before we aim at it.
        this.timer = window.setTimeout(() => {
          this.scroller.refresh();
          this.scroller.scrollToId(fragment);
        }, 90);
      });

    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      window.clearTimeout(this.timer);
      this.scroller.destroy();
    });
  }
}
