import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CountUpDirective } from '../core/count-up.directive';
import { RevealDirective } from '../core/reveal.directive';
import { SeoService } from '../core/seo.service';
import { SERVICES } from '../data/services';
import { FAQS, HOME_DESCRIPTION, INDUSTRIES, REGIONS, STATS, TAGLINE } from '../data/site';
import { MisPanelComponent } from '../panels/mis-panel.component';
import { BentoSectionComponent } from '../sections/bento-section.component';
import { ContactSectionComponent } from '../sections/contact-section.component';
import { EngagementSectionComponent } from '../sections/engagement-section.component';
import { FaqSectionComponent } from '../sections/faq-section.component';
import { FeatureRowsComponent } from '../sections/feature-rows.component';
import { FirmSectionComponent } from '../sections/firm-section.component';
import { PillarsSectionComponent } from '../sections/pillars-section.component';
import { PlacesSectionComponent } from '../sections/places-section.component';
import { ProofSectionComponent } from '../sections/proof-section.component';
import { CtaBandComponent } from '../shared/cta-band.component';
import { MarqueeComponent } from '../shared/marquee.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    RevealDirective,
    CountUpDirective,
    MisPanelComponent,
    MarqueeComponent,
    BentoSectionComponent,
    FeatureRowsComponent,
    EngagementSectionComponent,
    PillarsSectionComponent,
    PlacesSectionComponent,
    FirmSectionComponent,
    ProofSectionComponent,
    FaqSectionComponent,
    ContactSectionComponent,
    CtaBandComponent,
  ],
  template: `
    <!-- ------------------------------------------------------------- hero -->
    <section class="relative overflow-hidden pb-14 pt-[104px] md:pb-24 md:pt-[148px]">
      <div class="grid-bg pointer-events-none absolute inset-0" aria-hidden="true"></div>
      <span class="glow glow-ember -top-24 left-1/4 h-72 w-72 opacity-70" aria-hidden="true"></span>
      <span class="glow glow-cool right-0 top-40 h-80 w-80 opacity-60" aria-hidden="true"></span>

      <div class="shell relative">
        <div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div class="lg:col-span-6" appReveal>
            <p class="eyebrow">Gurugram, India &middot; Seven regions</p>
            <h1 class="mt-6 text-[clamp(2.4rem,6.2vw,4.4rem)]">
              Turn data into decisions,
              <span class="text-ember">innovation</span>
              and lasting growth.
            </h1>
            <p class="lede mt-7">
              Northwind Advisory builds the AI, data, product and finance capability a team is missing, in regulated
              industries where the rules shape the answer. Then we teach your people to run it without us.
            </p>
            <div class="mt-9 flex flex-wrap gap-3">
              <a class="btn btn-primary" routerLink="/" fragment="contact">Book a consult</a>
              <a class="btn btn-ghost" routerLink="/" fragment="services">See the seven pillars</a>
            </div>
            <p class="quiet mt-6">{{ tagline }} &mdash; and then helping you run it.</p>
          </div>

          <div class="relative lg:col-span-6" appReveal="110">
            <div class="relative">
              <app-mis-panel />
            </div>
            <p class="quiet mt-4 max-w-md">
              The panels on this site are live HTML, built to show the shape of a deliverable. They are examples, not
              screenshots of anyone's data.
            </p>
          </div>
        </div>

        <!-- The only real figures on the page, and they are about the team. -->
        <div class="hair-t mt-14 pt-9 md:mt-20" appReveal>
          <p class="mono text-[9px] text-faint">About the team, not client results</p>
          <ul class="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
            @for (s of stats; track s.label) {
              <li>
                <span
                  class="block text-[clamp(2rem,4.5vw,2.9rem)] font-semibold leading-none tracking-[-0.045em] text-cream"
                  [appCountUp]="s.value"
                  [suffix]="s.suffix"
                  >{{ s.value }}{{ s.suffix }}</span
                >
                <p class="mono mt-3 text-[9px] leading-relaxed text-faint">{{ s.label }}</p>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>

    <!-- ---------------------------------------------------------- marquee -->
    <div class="hair-t border-b border-cream/10 bg-ink-850 py-4">
      <app-marquee [items]="pillars" label="The seven pillars" />
    </div>
    <div class="border-b border-cream/10 bg-ink-850 py-4">
      <app-marquee [items]="reach" label="Regions and industries served" [reverse]="true" />
    </div>

    <app-bento-section />
    <app-feature-rows />
    <app-engagement-section />
    <app-pillars-section />
    <app-places-section />
    <app-firm-section />
    <app-proof-section />
    <app-faq-section [items]="faqs" kicker="Questions" heading="The things people ask first." id="home-faq" />
    <app-contact-section />
    <app-cta-band
      kicker="Next step"
      titleA="Start with one room,"
      titleB="not the whole floor."
      body="Tell us which pillar you need and we will come back with a shape and a cost. If the honest answer is that you do not need us yet, you will get that instead."
      cta="Book a consult"
      footnote="A paid comprehensive consult produces a written plan, timeline and cost analysis. The plan is yours to keep."
    />
  `,
})
export class HomeComponent implements OnInit {
  protected readonly stats = STATS;
  protected readonly tagline = TAGLINE;
  protected readonly faqs = FAQS;
  protected readonly pillars = SERVICES.map((s) => s.cardTitle);
  /** 'Other' is a form option, not something to run across a band. */
  protected readonly reach = [...REGIONS, ...INDUSTRIES.filter((i) => i !== 'Other')];

  private seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.set('Northwind Advisory - Helping you design success', HOME_DESCRIPTION);
  }
}
