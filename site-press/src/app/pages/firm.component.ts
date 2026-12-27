import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { FigureComponent } from "../ui/figure.component";
import { RevealDirective } from "../core/reveal.directive";
import { SeoService } from "../core/seo.service";
import { FIRM_IMAGE } from "../data/press-images";
import {
  ADDRESS,
  EMAIL,
  FAQS,
  INDUSTRIES,
  MISSION,
  PRINCIPLES,
  PROCESS,
  REGIONS,
  STATS,
  TEAM,
  VALUES,
  VISION,
} from "../data/site";

/** The firm: mission, vision, values, principles, the method, the people, FAQs. */
@Component({
  selector: "app-firm",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FigureComponent, RevealDirective],
  template: `
    <div class="route-enter">
      <!-- ============== HEAD ============== -->
      <header class="shell pt-10 md:pt-14">
        <hr class="rule-thick" />
        <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-3">
          <p class="kicker kicker-ink m-0">The firm</p>
          <p class="kicker m-0">Gurugram, India</p>
          <p class="kicker m-0 hidden md:block">Two people &#183; Seven pillars</p>
        </div>
        <hr class="rule" />

        <div class="mt-8 grid gap-x-10 gap-y-10 lg:mt-12 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <h1 class="font-display text-hed-1 text-balance m-0">
              A small practice, run by the people who do the work.
            </h1>
            <p class="standfirst mt-7 measure-wide m-0">{{ mission }}</p>
            <dl class="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-rule pt-7 md:grid-cols-4">
              @for (s of stats; track s.label) {
                <div>
                  <dd class="folio-xl m-0">{{ s.value }}{{ s.suffix }}</dd>
                  <dt class="kicker m-0 mt-2">{{ s.label }}</dt>
                </div>
              }
            </dl>
          </div>
          <div class="lg:col-span-5">
            <app-figure
              [image]="firmImage"
              [priority]="true"
              caption="Engagements are run by the people you meet on the first call."
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </div>
        </div>
      </header>

      <!-- ============== VISION ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="vision-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-7 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-3">
            <h2 id="vision-title" class="kicker m-0">Vision</h2>
          </div>
          <div class="lg:col-span-9">
            <p class="pull text-oxide m-0" [appReveal]="0">{{ vision }}</p>
          </div>
        </div>
      </section>

      <!-- ============== PRINCIPLES ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="principles-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-6 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="principles-title" class="font-display text-hed-2 m-0">How we work</h2>
          </div>
          <div class="lg:col-span-8">
            <p class="dek measure-wide m-0">
              Three commitments that decide what we take on and how an engagement ends.
            </p>
          </div>
        </div>

        <div class="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-3">
          @for (p of principles; track p.num; let i = $index) {
            <article class="border-t-2 border-ink pt-4" [appReveal]="i * 70">
              <p class="folio-xl m-0">{{ p.num }}</p>
              <h3 class="mt-3 font-display text-hed-4 m-0">{{ p.title }}</h3>
              <p class="copy-tight mt-3 m-0">{{ p.body }}</p>
            </article>
          }
        </div>
      </section>

      <!-- ============== VALUES ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="values-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-7 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="values-title" class="font-display text-hed-2 m-0">Values</h2>
          </div>
          <div class="lg:col-span-8">
            <ul class="m-0 grid list-none gap-x-10 gap-y-0 p-0 sm:grid-cols-2">
              @for (value of values; track value; let i = $index) {
                <li class="flex items-baseline gap-4 border-b border-rule-soft py-3">
                  <span class="folio text-ink-3">{{ pad(i + 1) }}</span>
                  <span class="font-display text-hed-4">{{ value }}</span>
                </li>
              }
            </ul>
          </div>
        </div>
      </section>

      <!-- ============== THE METHOD ============== -->
      <section class="mt-20 bg-paper-2 py-16 md:mt-28 md:py-24" aria-labelledby="process-title">
        <div class="shell">
          <hr class="rule-thick" />
          <div class="grid gap-x-10 gap-y-6 pt-8 lg:grid-cols-12">
            <div class="lg:col-span-4">
              <h2 id="process-title" class="font-display text-hed-2 m-0">The five steps</h2>
            </div>
            <div class="lg:col-span-8">
              <p class="dek measure-wide m-0">
                Every engagement, whichever pillar it starts in, runs through the same five steps.
                Step two produces a written plan with timelines, milestones and a cost analysis,
                and you are free to stop there.
              </p>
            </div>
          </div>

          <div class="mt-12 overflow-x-auto">
            <table class="table-press min-w-[40rem]">
              <caption>
                The engagement, step by step
              </caption>
              <thead>
                <tr>
                  <th scope="col" class="w-12">No.</th>
                  <th scope="col">Step</th>
                  <th scope="col">What it is for</th>
                  <th scope="col">Artefacts</th>
                </tr>
              </thead>
              <tbody>
                @for (step of process; track step.number) {
                  <tr>
                    <td class="folio">{{ step.number }}</td>
                    <th scope="row">{{ step.name }}</th>
                    <td>{{ step.caption }}</td>
                    <td class="kicker">{{ step.chips }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <ol class="mt-14 m-0 list-none space-y-0 p-0">
            @for (step of process; track step.number; let i = $index) {
              <li class="border-t border-rule py-7" [appReveal]="0">
                <div class="grid gap-x-10 gap-y-3 md:grid-cols-12">
                  <div class="md:col-span-3">
                    <p class="folio-xl m-0">{{ step.number }}</p>
                    <p class="kicker m-0 mt-2">{{ step.tag }}</p>
                  </div>
                  <div class="md:col-span-9">
                    <h3 class="font-display text-hed-3 m-0">{{ step.name }}</h3>
                    <p class="standfirst mt-2 m-0">{{ step.caption }}</p>
                    <p class="copy measure-wide mt-4 m-0">{{ step.body }}</p>
                  </div>
                </div>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- ============== THE PEOPLE ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="people-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-6 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="people-title" class="font-display text-hed-2 m-0">The people</h2>
          </div>
          <div class="lg:col-span-8">
            <p class="dek measure-wide m-0">
              Two consultants. There is no bench behind them and no junior team the work gets
              handed down to.
            </p>
          </div>
        </div>

        <div class="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2">
          @for (member of team; track member.name; let i = $index) {
            <article class="border-t-[3px] border-ink pt-5" [appReveal]="i * 80">
              <h3 class="font-display text-hed-3 m-0">{{ member.name }}</h3>
              <p class="kicker m-0 mt-1.5">{{ member.role }}</p>
              <p class="copy mt-5 m-0">{{ member.body }}</p>
              <ul class="mt-5 m-0 list-none p-0">
                @for (skill of member.skills; track skill) {
                  <li class="copy-tight border-b border-rule-soft py-2">{{ skill }}</li>
                }
              </ul>
              @if (member.linkedin) {
                <p class="mt-5 m-0">
                  <a
                    class="link"
                    [href]="member.linkedin"
                    rel="noopener noreferrer"
                    target="_blank"
                    >LinkedIn profile<span class="sr-only"> (opens in a new tab)</span></a
                  >
                </p>
              }
            </article>
          }
        </div>
      </section>

      <!-- ============== REACH ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="reach-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-9 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="reach-title" class="font-display text-hed-2 m-0">Where and for whom</h2>
          </div>
          <div class="lg:col-span-4">
            <p class="kicker m-0">Regions delivered to</p>
            <ul class="mt-4 m-0 list-none p-0">
              @for (region of regions; track region) {
                <li class="copy-tight border-b border-rule-soft py-2">{{ region }}</li>
              }
            </ul>
          </div>
          <div class="lg:col-span-4">
            <p class="kicker m-0">Industries</p>
            <ul class="mt-4 m-0 list-none p-0">
              @for (industry of industries; track industry) {
                <li class="copy-tight border-b border-rule-soft py-2">{{ industry }}</li>
              }
            </ul>
            <p class="copy-tight mt-6 m-0">{{ address }}</p>
          </div>
        </div>
      </section>

      <!-- ============== FAQ ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="firm-faq-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-8 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="firm-faq-title" class="font-display text-hed-2 m-0">
              Questions about the firm
            </h2>
          </div>
          <div class="lg:col-span-8">
            @for (faq of faqs; track faq.q) {
              <details class="faq-item">
                <summary class="faq-summary">
                  <span>{{ faq.q }}</span>
                  <span class="faq-sign" aria-hidden="true">+</span>
                </summary>
                <p class="copy-tight pb-5 m-0 measure-wide">{{ faq.a }}</p>
              </details>
            }
          </div>
        </div>
      </section>

      <!-- ============== CLOSE ============== -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="firm-close-title">
        <hr class="rule-thick" />
        <div class="mt-7 grid gap-x-10 gap-y-7 lg:grid-cols-12">
          <div class="lg:col-span-8">
            <h2 id="firm-close-title" class="font-display text-hed-2 text-balance m-0">
              If one of the seven pillars matches what is going wrong, say so.
            </h2>
            <p class="copy measure-wide mt-5 m-0">
              The first call is a conversation, not a pitch. If the honest answer is that you do
              not need us, that is the answer you will get.
            </p>
          </div>
          <div class="lg:col-span-4 lg:text-right">
            <div class="flex flex-wrap gap-3 lg:justify-end">
              <a routerLink="/contact" class="btn">Start a conversation</a>
              <a [href]="'mailto:' + email" class="btn btn-ghost">Email directly</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class FirmComponent {
  private readonly seo = inject(SeoService);

  protected readonly mission = MISSION;
  protected readonly vision = VISION;
  protected readonly values = VALUES;
  protected readonly principles = PRINCIPLES;
  protected readonly process = PROCESS;
  // TEAM is a heterogeneous literal (only one member carries a LinkedIn URL),
  // so normalise the shape rather than reaching into a union in the template.
  protected readonly team = TEAM.map((member) => ({
    ...member,
    linkedin: (member as { linkedin?: string }).linkedin,
  }));
  protected readonly faqs = FAQS;
  protected readonly stats = STATS;
  protected readonly regions = REGIONS;
  protected readonly industries = INDUSTRIES;
  protected readonly address = ADDRESS;
  protected readonly email = EMAIL;
  protected readonly firmImage = FIRM_IMAGE;

  constructor() {
    this.seo.apply({
      title: "The Firm",
      description:
        "Northwind Advisory is a two-person practice in Gurugram: mission, vision, values, the five-step engagement, and the people who run it.",
      path: "/firm",
      image: FIRM_IMAGE,
    });
  }

  protected pad(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }
}
