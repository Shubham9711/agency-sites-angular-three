import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * The panel a hotspot opens. Focus moves in on open and returns to the opener
 * on close, so the markers stay usable from the keyboard alone.
 */
@Component({
  selector: 'app-hotspot-card',
  standalone: true,
  template: `
    <div
      #panel
      [id]="panelId()"
      tabindex="-1"
      role="group"
      [attr.aria-labelledby]="panelId() + '-t'"
      class="lantern-glass relative w-full overflow-hidden p-7 pl-8 outline-none"
    >
      <span aria-hidden="true" class="absolute inset-y-0 left-0 w-[3px]" [style.background]="accent()"></span>
      <div class="flex items-start justify-between gap-5">
        <h4 [id]="panelId() + '-t'" class="label text-[10px] leading-relaxed" [style.color]="accent()">
          {{ label() }}
        </h4>
        <button
          type="button"
          (click)="close()"
          class="-mr-1 -mt-1 shrink-0 border border-cream/25 px-2 pb-[3px] text-base leading-none text-cream/70 transition hover:border-cream/60 hover:text-cream"
        >
          <span aria-hidden="true">&times;</span>
          <span class="sr-only">Close {{ label() }}</span>
        </button>
      </div>
      <p class="mt-4 text-[15px] leading-[1.7] text-cream/80">{{ body() }}</p>
      <p class="label mt-5 text-[8px] text-cream/35">Esc to close</p>
    </div>
  `,
})
export class HotspotCardComponent implements AfterViewInit {
  label = input.required<string>();
  body = input.required<string>();
  accent = input('#c8a469');
  panelId = input.required<string>();
  closed = output<void>();

  private panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private opener = typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null);

  ngAfterViewInit() {
    this.panel().nativeElement.focus({ preventScroll: true });
  }

  @HostListener('document:keydown.escape')
  close() {
    // Hand focus back before the parent tears this panel down.
    this.opener?.focus?.({ preventScroll: true });
    this.closed.emit();
  }
}
