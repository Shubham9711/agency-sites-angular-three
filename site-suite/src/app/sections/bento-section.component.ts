import { Component } from '@angular/core';
import { RevealDirective } from '../core/reveal.directive';
import { INDUSTRIES, PRINCIPLES, REGIONS } from '../data/site';
import { AmcPanelComponent } from '../panels/amc-panel.component';
import { CurriculumPanelComponent } from '../panels/curriculum-panel.component';
import { FunnelPanelComponent } from '../panels/funnel-panel.component';
import { MatrixPanelComponent } from '../panels/matrix-panel.component';

/**
 * The bento grid. Varied cell sizes, four live panels and two cells of plain
 * fact, reflowing to a single column on a phone.
 */
@Component({
  selector: 'app-bento-section',
  standalone: true,
  imports: [
    RevealDirective,
    AmcPanelComponent,
    CurriculumPanelComponent,
    FunnelPanelComponent,
    MatrixPanelComponent,
  ],
  template: `
    <section id="services" class="shell py-16 md:py-26">
      <div class="max-w-3xl" appReveal>
        <p class="eyebrow">What you actually get</p>
        <h2 class="mt-5 text-[clamp(1.95rem,4.8vw,3.3rem)]">
          Not a deck. The artefacts the work
          <span class="serifline text-ember-300">leaves behind.</span>
        </h2>
        <p class="lede mt-5">
          Every panel below is a working example of a deliverable, built in the browser rather than screenshotted from
          a client. The shapes are real; the numbers are not anyone's.
        </p>
      </div>

      <div class="bento mt-10 md:mt-14">
        <div class="bento-cell b-3" appReveal>
          <div>
            <p class="mono text-[10px] text-ember">Pillar 05 &mdash; AMC</p>
            <h3 class="mt-2 text-xl">A board that stays boring</h3>
            <p class="lede mt-2 text-[0.875rem]">
              Uptime, a patch queue and a written response time. Quiet months are the thing you are buying.
            </p>
          </div>
          <app-amc-panel />
        </div>

        <div class="bento-cell b-3" appReveal="90">
          <div>
            <p class="mono text-[10px] text-ember">Pillar 01 &mdash; AI education</p>
            <h3 class="mt-2 text-xl">A curriculum, not a webinar</h3>
            <p class="lede mt-2 text-[0.875rem]">
              Modules built backwards from your team's own work, with one artefact kept per module.
            </p>
          </div>
          <app-curriculum-panel />
        </div>

        <div class="bento-cell b-2 justify-between" appReveal>
          <div>
            <p class="mono text-[10px] text-ember">{{ principle.num }}</p>
            <h3 class="mt-3 text-xl">{{ principle.title }}</h3>
          </div>
          <p class="lede text-[0.9375rem]">{{ principle.body }}</p>
          <p class="quiet">A working principle, not a promise about results.</p>
        </div>

        <div class="bento-cell b-4" appReveal="90">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="mono text-[10px] text-ember">Pillar 02 &mdash; AI consulting</p>
              <h3 class="mt-2 text-xl">Ranked by value, not novelty</h3>
            </div>
            <p class="lede max-w-sm text-[0.875rem]">
              Some candidates get a clear do-not-build. Saying so is part of the job.
            </p>
          </div>
          <app-matrix-panel />
        </div>

        <div class="bento-cell b-4" appReveal>
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="mono text-[10px] text-ember">Pillar 06 &mdash; Growth marketing</p>
              <h3 class="mt-2 text-xl">Spend argued with evidence</h3>
            </div>
            <p class="lede max-w-sm text-[0.875rem]">
              A funnel you can see through and a log of what was tried, including what did nothing.
            </p>
          </div>
          <app-funnel-panel />
        </div>

        <div class="bento-cell b-2 justify-between" appReveal="90">
          <div>
            <p class="mono text-[10px] text-ember">Where and who</p>
            <h3 class="mt-3 text-xl">Seven regions, five industries</h3>
          </div>
          <div>
            <p class="mono text-[9px] text-faint">Regions delivered to</p>
            <ul class="mt-2 flex flex-wrap gap-1.5">
              @for (r of regions; track r) {
                <li class="chip">{{ r }}</li>
              }
            </ul>
          </div>
          <div>
            <p class="mono text-[9px] text-faint">Industries</p>
            <ul class="mt-2 flex flex-wrap gap-1.5">
              @for (i of industries; track i) {
                <li class="chip">{{ i }}</li>
              }
            </ul>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class BentoSectionComponent {
  protected readonly regions = REGIONS;
  protected readonly industries = INDUSTRIES;
  protected readonly principle = PRINCIPLES[1];
}
