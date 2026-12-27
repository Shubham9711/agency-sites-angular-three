import {
  AfterViewInit,
  Directive,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  input,
  numberAttribute,
} from "@angular/core";
import { reducedMotion } from "./media";

/**
 * Restrained entrance for editorial blocks.
 *
 * The contract, in order of importance:
 *  1. The element is visible in the stylesheet. The hidden state (`.rv`) is
 *     only ever added here, at runtime, in the browser. If this directive
 *     never runs - no JS, an error, an old engine - the content is simply on
 *     the page. Nothing can ship invisible.
 *  2. If the element is already inside (or above) the viewport when the
 *     directive initialises, it reveals on the next frame rather than waiting
 *     for a scroll that may never come.
 *  3. A timeout guard reveals everything regardless after 1.2s.
 *  4. prefers-reduced-motion skips the whole mechanism.
 */
@Directive({
  selector: "[appReveal]",
  standalone: true,
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  /** Optional stagger in milliseconds. */
  readonly appReveal = input(0, { transform: numberAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private guard?: ReturnType<typeof setTimeout>;
  private frame = 0;
  private done = false;

  ngAfterViewInit(): void {
    const el: HTMLElement = this.host.nativeElement;

    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      reducedMotion()
    ) {
      return;
    }

    el.classList.add("rv");

    this.zone.runOutsideAngular(() => {
      // Already on screen (or scrolled past): reveal immediately.
      const rect = el.getBoundingClientRect();
      const onScreen = rect.top < window.innerHeight * 0.96 && rect.bottom > 0;
      if (onScreen) {
        this.frame = requestAnimationFrame(() => this.reveal());
      } else {
        this.observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) this.reveal();
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
        );
        this.observer.observe(el);
      }

      // Belt and braces: nothing stays hidden past this point, ever.
      this.guard = setTimeout(() => this.reveal(), 1200);
    });
  }

  private reveal(): void {
    if (this.done) return;
    this.done = true;
    const el: HTMLElement = this.host.nativeElement;
    const delay = this.appReveal();
    const apply = () => {
      el.classList.remove("rv");
      el.classList.add("rv-in");
    };
    if (delay > 0) setTimeout(apply, delay);
    else apply();
    this.teardown();
  }

  private teardown(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    if (this.guard) clearTimeout(this.guard);
    this.guard = undefined;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  ngOnDestroy(): void {
    this.teardown();
  }
}
