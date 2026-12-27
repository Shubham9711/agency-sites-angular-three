import { Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { filter } from 'rxjs';
import { HeaderComponent } from './ui/header.component';
import { FooterComponent } from './ui/footer.component';
import { SmoothScrollService } from './core/smooth-scroll.service';
import { HOME_DESCRIPTION, TAGLINE } from './data/site';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-lantern focus:px-4 focus:py-2 focus:text-night"
      >Skip to content</a
    >
    <app-header />
    <main id="main"><router-outlet /></main>
    <app-footer />
  `,
})
export class AppComponent implements OnInit {
  private smooth = inject(SmoothScrollService);
  private router = inject(Router);
  private title = inject(Title);
  private meta = inject(Meta);

  ngOnInit() {
    this.smooth.start();
    document.documentElement.classList.add('rv-ready');
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((e) => {
      const hash = e.urlAfterRedirects.split('#')[1];
      setTimeout(() => {
        if (hash && this.smooth.scrollToId(hash)) return;
        if (!hash) this.smooth.scrollTop();
      }, 60);
      // Service pages set their own title and description, so returning home
      // has to put both back.
      if (e.urlAfterRedirects.split(/[?#]/)[0] === '/') {
        this.title.setTitle(`Northwind Advisory | ${TAGLINE}`);
        this.meta.updateTag({ name: 'description', content: HOME_DESCRIPTION });
      }
    });
  }
}
