import { Component, input } from '@angular/core';

@Component({
  selector: 'app-kicker',
  standalone: true,
  template: `
    <div class="mono flex items-center gap-4 text-[10px]" [style.color]="color()">
      <span class="rounded border px-2 py-1" [style.borderColor]="color()">{{ n() }}</span>
      <span class="h-px w-10 bg-current opacity-50"></span>
      <span>{{ label() }}</span>
    </div>
  `,
})
export class KickerComponent {
  n = input.required<string>();
  label = input.required<string>();
  color = input('#4b3fd4');
}
