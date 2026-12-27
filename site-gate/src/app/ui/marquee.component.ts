import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  input,
} from '@angular/core';
import { scroll } from 'motion';
import { reducedMotion } from '../core/media';

/**
 * Horizontal marquee.
 *
 * Runs on true content only - the seven regions, the five industries, the
 * five-step method. There is no client logo wall on this site because there
 * are no publishable clients.
 *
 * The first track is the real, readable list. The duplicate that makes the
 * loop seamless is aria-hidden, so a screen reader hears each item once.
 * Scroll velocity nudges the speed; with prefers-reduced-motion the loop
 * never starts and the list becomes a plain horizontally scrollable row.
 */
@Component({
  selector: 'app-marquee',
  standalone: true,
  template: `
    <div class="marquee">
      <div class="flex shrink-0" #row>
        <div class="marquee-track" #track>
          @for (item of items(); track item) {
            <span [class]="toneClass()">{{ item }}</span>
            <span class="machine text-ash" aria-hidden="true">&#47;&#47;</span>
          }
        </div>
        <div class="marquee-track" aria-hidden="true">
          @for (item of items(); track item) {
            <span [class]="toneClass()">{{ item }}</span>
            <span class="machine text-ash">&#47;&#47;</span>
          }
        </div>
      </div>
    </div>
  `,
})
export class MarqueeComponent implements AfterViewInit, OnDestroy {
  items = input.required<readonly string[]>();
  /** Pixels per second at rest. Negative scrolls the other way. */
  speed = input(34);
  tone = input<'display' | 'mono'>('display');

  @ViewChild('row') row?: ElementRef<HTMLElement>;
  @ViewChild('track') track?: ElementRef<HTMLElement>;

  private raf = 0;
  private offset = 0;
  private last = 0;
  private boost = 0;
  private lastY = 0;
  private stopScroll?: VoidFunction;
  private dead = false;

  toneClass(): string {
    return this.tone() === 'mono'
      ? 'machine-lg whitespace-nowrap text-haze'
      : 'display whitespace-nowrap text-[clamp(1.75rem,5.5vw,3.75rem)] text-bone';
  }

  ngAfterViewInit(): void {
    if (reducedMotion()) return;
    const row = this.row?.nativeElement;
    const track = this.track?.nativeElement;
    if (!row || !track) return;

    try {
      this.stopScroll = scroll((_p: number, info: { y: { current: number } }) => {
        const y = info.y.current;
        const d = y - this.lastY;
        this.lastY = y;
        this.boost = Math.max(-900, Math.min(900, this.boost + d * 6));
      });
    } catch {
      /* speed simply stays constant */
    }

    const step = (now: number) => {
      this.raf = 0;
      if (this.dead) return;
      if (document.hidden) {
        this.last = 0;
        this.raf = requestAnimationFrame(step);
        return;
      }
      if (!this.last) this.last = now;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;

      this.boost *= 0.92;
      this.offset -= (this.speed() + this.boost) * dt;

      const width = track.offsetWidth;
      if (width > 0) {
        if (this.offset <= -width) this.offset += width;
        if (this.offset > 0) this.offset -= width;
      }
      row.style.transform = `translate3d(${this.offset}px, 0, 0)`;
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  ngOnDestroy(): void {
    this.dead = true;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.stopScroll?.();
  }
}
