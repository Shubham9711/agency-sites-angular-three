import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  NgZone,
  OnDestroy,
  computed,
  inject,
  signal,
} from "@angular/core";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { Subscription, filter } from "rxjs";
import { MastheadComponent } from "./ui/masthead.component";
import { ColophonComponent } from "./ui/colophon.component";

/**
 * The shell: skip link, running head, the page, the colophon.
 *
 * It also owns the two things that have to be measured against the document
 * rather than a component: how far through the page the reader is, and where
 * focus should land after a route change.
 */
@Component({
  selector: "app-root",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, MastheadComponent, ColophonComponent],
  template: `
    <a class="skip-link" href="#main">Skip to the article</a>

    <app-masthead [progress]="progress()" [showProgress]="isArticle()" />

    <main
      id="main"
      #main
      tabindex="-1"
      class="block pt-[68px] lg:pt-[76px]"
    >
      <router-outlet />
    </main>

    <app-colophon />
  `,
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);

  protected readonly progress = signal(0);
  private readonly url = signal("/");
  protected readonly isArticle = computed(() => this.url().startsWith("/pillars/"));

  private sub?: Subscription;
  private onScroll?: () => void;
  private lastPath = "";

  constructor() {
    this.sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.url.set(e.urlAfterRedirects);
        const path = e.urlAfterRedirects.split("#")[0] ?? "";
        const changed = path !== this.lastPath;
        this.lastPath = path;
        this.measure();
        if (changed && typeof document !== "undefined") {
          // Move focus to the page body so keyboard and screen-reader users
          // start at the new article rather than back at the masthead.
          requestAnimationFrame(() => {
            const main = document.getElementById("main");
            if (main && !window.location.hash) main.focus({ preventScroll: true });
          });
        }
      });
  }

  ngAfterViewInit(): void {
    if (typeof window === "undefined") return;
    this.zone.runOutsideAngular(() => {
      let ticking = false;
      this.onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          this.measure();
        });
      };
      window.addEventListener("scroll", this.onScroll, { passive: true });
      window.addEventListener("resize", this.onScroll, { passive: true });
      this.measure();
    });
  }

  private measure(): void {
    if (typeof window === "undefined") return;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const value = scrollable > 40 ? window.scrollY / scrollable : 0;
    const clamped = Math.min(1, Math.max(0, value));
    if (Math.abs(clamped - this.progress()) > 0.002) {
      this.zone.run(() => this.progress.set(clamped));
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.onScroll && typeof window !== "undefined") {
      window.removeEventListener("scroll", this.onScroll);
      window.removeEventListener("resize", this.onScroll);
    }
  }
}
