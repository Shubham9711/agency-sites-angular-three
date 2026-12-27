import { Component } from '@angular/core';
import { RevealDirective } from '../core/reveal.directive';
import { MISSION, PRINCIPLES, TEAM, VALUES, VISION } from '../data/site';

/** Mission, vision, values, principles and the two people who do the work. */
@Component({
  selector: 'app-firm-section',
  standalone: true,
  imports: [RevealDirective],
  template: `
    <section id="team" class="bg-ink-850 py-16 md:py-26">
      <div class="shell">
        <div class="max-w-3xl" appReveal>
          <p class="eyebrow">The firm</p>
          <h2 class="mt-5 text-[clamp(1.95rem,4.8vw,3.3rem)]">
            Small on purpose, and
            <span class="serifline text-ember-300">selective about intake.</span>
          </h2>
        </div>

        <div class="mt-10 grid gap-4 md:mt-14 lg:grid-cols-2">
          <div class="card-dark p-7 md:p-9" appReveal>
            <p class="mono text-[10px] text-ember">Mission</p>
            <p class="mt-4 text-[1.0625rem] leading-relaxed text-cream md:text-xl">{{ mission }}</p>
          </div>
          <div class="card-dark p-7 md:p-9" appReveal="80">
            <p class="mono text-[10px] text-ember">Vision</p>
            <p class="mt-4 text-[1.0625rem] leading-relaxed text-cream md:text-xl">{{ vision }}</p>
          </div>
        </div>

        <div class="mt-4 card-dark p-7 md:p-9" appReveal>
          <p class="mono text-[10px] text-ember">Values</p>
          <ul class="mt-5 flex flex-wrap gap-2">
            @for (v of values; track v) {
              <li class="chip text-[11px] text-cream">{{ v }}</li>
            }
          </ul>
        </div>

        <h3 class="mt-14 text-2xl md:mt-20 md:text-3xl" appReveal>How we work</h3>
        <ul class="mt-6 grid gap-4 lg:grid-cols-3">
          @for (p of principles; track p.num) {
            <li class="card-dark flex flex-col gap-3 p-6" appReveal="{{ $index * 70 }}">
              <span class="mono text-[10px] text-ember">{{ p.num }}</span>
              <h4 class="text-lg">{{ p.title }}</h4>
              <p class="lede text-[0.9375rem]">{{ p.body }}</p>
            </li>
          }
        </ul>

        <h3 class="mt-14 text-2xl md:mt-20 md:text-3xl" appReveal>Who you will actually work with</h3>
        <ul class="mt-6 grid gap-4 md:grid-cols-2">
          @for (t of team; track t.name) {
            <li class="card-dark flex flex-col gap-4 p-7" appReveal="{{ $index * 80 }}">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <h4 class="text-xl">{{ t.name }}</h4>
                  <p class="mono mt-2 text-[10px] text-ember">{{ t.role }}</p>
                </div>
                @if (t.linkedin) {
                  <a class="btn btn-sm btn-ghost shrink-0" [href]="t.linkedin" target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                }
              </div>
              <p class="lede text-[0.9375rem]">{{ t.body }}</p>
              <ul class="mt-auto flex flex-wrap gap-1.5 pt-1">
                @for (s of t.skills; track s) {
                  <li class="chip">{{ s }}</li>
                }
              </ul>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class FirmSectionComponent {
  protected readonly mission = MISSION;
  protected readonly vision = VISION;
  protected readonly values = VALUES;
  protected readonly principles = PRINCIPLES;
  /** TEAM's two records differ in shape; this gives the template one type. */
  protected readonly team: ReadonlyArray<{
    name: string;
    role: string;
    body: string;
    skills: string[];
    color: string;
    linkedin?: string;
  }> = TEAM;
}
