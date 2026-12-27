import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  NgZone,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  signal,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { FigureComponent } from "../ui/figure.component";
import { RevealDirective } from "../core/reveal.directive";
import { SeoService } from "../core/seo.service";
import { PILLARS, pillarFor, pillarNeighbours } from "../core/press";
import { EMAIL } from "../data/site";

type TocEntry = { id: string; label: string };

/** Flat rows for the comparison table that appears on every article. */
const PILLAR_ROWS = PILLARS.map((p) => ({
  slug: p.service.slug,
  index: p.service.index,
  title: p.service.cardTitle,
  engagement: p.service.engagement,
  start: p.service.startingShape,
}));

const TOC: TocEntry[] = [
  { id: "brief", label: "The brief" },
  { id: "deliverables", label: "What you get" },
  { id: "method", label: "How it runs" },
  { id: "costs", label: "Cost and start" },
  { id: "audience", label: "Who it is for" },
  { id: "questions", label: "Questions" },
];

/**
 * A pillar, set as an article: standfirst, lead photograph, drop cap, pull
 * quote, margin notes, a numbered method, a costs box, a glance table and an
 * FAQ, with a sticky contents list in the left margin.
 */
@Component({
  selector: "app-pillar",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FigureComponent, RevealDirective],
  template: `
    @if (pillar(); as p) {
      <div class="route-enter">
        <!-- ============== ARTICLE HEAD ============== -->
        <header class="shell pt-10 md:pt-14">
          <hr class="rule-thick" />
          <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-3">
            <p class="kicker kicker-ink m-0" [style.color]="p.ink">{{ p.service.kicker }}</p>
            <p class="kicker m-0">{{ p.service.label }}</p>
            <p class="kicker m-0 hidden md:block">{{ p.service.engagement }}</p>
          </div>
          <hr class="rule" />

          <div class="mt-8 grid gap-x-10 gap-y-8 lg:mt-12 lg:grid-cols-12">
            <div class="lg:col-span-8">
              <h1 class="font-display text-hed-1 text-balance m-0">
                {{ p.service.titleA }} <span [style.color]="p.ink">{{ p.service.titleB }}</span>
              </h1>
            </div>
            <div class="lg:col-span-4">
              <p class="standfirst m-0">{{ p.service.standfirst }}</p>
            </div>
          </div>

          @if (p.image) {
            <div class="mt-10 md:mt-14">
              <app-figure
                [image]="p.image"
                [priority]="true"
                [caption]="leadCaption()"
                sizes="(min-width: 1024px) 86vw, 100vw"
              />
            </div>
          }
        </header>

        <!-- ============== BODY ============== -->
        <div class="shell mt-14 md:mt-20">
          <div class="lg:grid lg:grid-cols-12 lg:gap-x-10">
            <!-- Sticky contents -->
            <aside class="hidden lg:col-span-3 lg:block" aria-labelledby="toc-title">
              <div class="sticky top-[112px]">
                <p id="toc-title" class="kicker m-0">Contents</p>
                <nav class="mt-4" aria-label="Sections of this article">
                  <ul class="m-0 list-none p-0">
                    @for (item of toc; track item.id) {
                      <li>
                        <a
                          class="toc-link"
                          [href]="'#' + item.id"
                          [attr.aria-current]="active() === item.id ? 'true' : null"
                          (click)="jump($event, item.id)"
                          >{{ item.label }}</a
                        >
                      </li>
                    }
                  </ul>
                </nav>
                <hr class="rule mt-7" />
                <p class="kicker mt-5 m-0">Pillar {{ p.service.index }} of 07</p>
                <p class="mt-5 m-0">
                  <a routerLink="/contact" class="readon"
                    >{{ p.service.heroCta }} <span aria-hidden="true">&#8594;</span></a
                  >
                </p>
              </div>
            </aside>

            <div class="lg:col-span-9">
              <!-- ===== THE BRIEF ===== -->
              <section
                id="brief"
                data-toc-section
                class="scroll-mt-28"
                aria-labelledby="brief-title"
              >
                <h2 id="brief-title" tabindex="-1" class="kicker m-0">The brief</h2>
                <div class="mt-6 xl:grid xl:grid-cols-9 xl:gap-x-8">
                  <div class="xl:col-span-6">
                    <p class="copy dropcap m-0">{{ p.service.description }}</p>
                    @if (p.station) {
                      <p class="copy mt-5 m-0">{{ p.station.bridge }}</p>
                      <blockquote class="pull mt-10 mb-0 ml-0 mr-0" [style.color]="p.ink">
                        {{ p.station.beats[1] }}
                      </blockquote>
                    }
                  </div>
                  <div class="mt-10 xl:col-span-3 xl:mt-0">
                    @if (p.station) {
                      <div class="space-y-6">
                        @for (note of p.station.hotspots; track note.id) {
                          <aside class="sidenote">
                            <p class="sidenote-label m-0" [style.color]="p.ink">{{ note.label }}</p>
                            <p class="sidenote-body m-0">{{ note.body }}</p>
                          </aside>
                        }
                      </div>
                    }
                  </div>
                </div>
              </section>

              <!-- ===== WHAT YOU GET ===== -->
              <section
                id="deliverables"
                data-toc-section
                class="mt-20 scroll-mt-28"
                aria-labelledby="deliverables-title"
              >
                <hr class="rule-thick" />
                <h2
                  id="deliverables-title"
                  tabindex="-1"
                  class="mt-6 font-display text-hed-2 m-0"
                >
                  {{ p.service.offeringsTitleA }}
                  <span [style.color]="p.ink">{{ p.service.offeringsTitleB }}</span>
                </h2>
                <p class="dek measure-wide mt-5 m-0">{{ p.service.offeringsBody }}</p>

                <ul class="mt-9 m-0 grid list-none gap-x-10 gap-y-0 p-0 md:grid-cols-2">
                  @for (d of p.service.deliverables; track d; let i = $index) {
                    <li class="flex items-baseline gap-4 border-b border-rule-soft py-3">
                      <span class="folio text-ink-3">{{ pad(i + 1) }}</span>
                      <span class="copy-tight">{{ d }}</span>
                    </li>
                  }
                </ul>
              </section>

              <!-- ===== HOW IT RUNS ===== -->
              <section
                id="method"
                data-toc-section
                class="mt-20 scroll-mt-28"
                aria-labelledby="method-title"
              >
                <hr class="rule-thick" />
                <p class="kicker mt-6 m-0">{{ p.service.playbookLabel }}</p>
                <h2
                  id="method-title"
                  tabindex="-1"
                  class="mt-3 font-display text-hed-2 m-0"
                >
                  {{ p.service.playbookTitleA
                  }}<em [style.color]="p.ink">{{ p.service.playbookTitleEm }}</em>
                  {{ p.service.playbookTitleB }}
                </h2>
                <p class="dek measure-wide mt-5 m-0">{{ p.service.playbookBody }}</p>

                <ol class="mt-10 m-0 grid list-none gap-x-8 gap-y-10 p-0 md:grid-cols-3">
                  @for (step of p.service.steps; track step.tag; let i = $index) {
                    <li class="border-t-2 border-ink pt-4" [appReveal]="i * 70">
                      <p class="kicker m-0" [style.color]="p.ink">{{ step.tag }}</p>
                      <h3 class="mt-3 font-display text-hed-4 m-0">{{ step.title }}</h3>
                      <p class="copy-tight mt-3 m-0">{{ step.body }}</p>
                    </li>
                  }
                </ol>
              </section>

              <!-- ===== COST AND START ===== -->
              <section
                id="costs"
                data-toc-section
                class="mt-20 scroll-mt-28"
                aria-labelledby="costs-title"
              >
                <hr class="rule-thick" />
                <div class="mt-6 xl:grid xl:grid-cols-9 xl:gap-x-8">
                  <div class="xl:col-span-5">
                    <h2
                      id="costs-title"
                      tabindex="-1"
                      class="font-display text-hed-2 m-0"
                    >
                      What this costs and how it starts
                    </h2>
                    <dl class="mt-7 m-0">
                      <div class="border-t-2 border-ink pt-3">
                        <dt class="kicker m-0">Engagement shape</dt>
                        <dd class="m-0 mt-1.5 font-display text-hed-4">
                          {{ p.service.engagement }}
                        </dd>
                      </div>
                      <div class="mt-6 border-t border-rule pt-3">
                        <dt class="kicker m-0">Starts with</dt>
                        <dd class="m-0 mt-1.5 copy-tight">{{ p.service.startingShape }}</dd>
                      </div>
                      <div class="mt-6 border-t border-rule pt-3">
                        <dt class="kicker m-0">Fees</dt>
                        <dd class="m-0 mt-1.5 copy-tight">
                          Quoted in writing after the first call, against the scope above. No price
                          is published here because none of this work has a list price.
                        </dd>
                      </div>
                    </dl>
                    <p class="mt-8 m-0">
                      <a routerLink="/contact" class="btn">{{ p.service.heroCta }}</a>
                    </p>
                  </div>

                  <div class="mt-10 xl:col-span-4 xl:mt-0">
                    <div class="border border-rule bg-paper-2 p-6 md:p-7">
                      <p class="kicker m-0">What you should end up with</p>
                      <ul class="mt-4 m-0 list-none space-y-3 p-0">
                        @for (g of p.service.goals; track g) {
                          <li class="copy-tight flex items-baseline gap-3">
                            <span aria-hidden="true" [style.color]="p.ink">&#9642;</span>
                            <span>{{ g }}</span>
                          </li>
                        }
                      </ul>
                    </div>

                    <!--
                      PLACEHOLDER - CHECKABLE FIGURES FOR THIS PILLAR
                      ===============================================
                      services.ts carries two 'metrics' slots per pillar, both
                      flagged 'pending: true' while no figure can be published.
                      Pending entries render nothing at all - no zero, no dash,
                      no invented number. Clear the flag and add a real value
                      once the client has permission to publish it.
                    -->
                    @if (figures().length > 0) {
                      <dl class="mt-6 grid grid-cols-2 gap-6 border-t-2 border-ink pt-5">
                        @for (m of figures(); track m.label) {
                          <div>
                            <dd class="folio-xl m-0">{{ m.value }}</dd>
                            <dt class="kicker m-0 mt-2">{{ m.label }}</dt>
                          </div>
                        }
                      </dl>
                    }
                  </div>
                </div>
              </section>

              <!-- ===== WHO IT IS FOR ===== -->
              <section
                id="audience"
                data-toc-section
                class="mt-20 scroll-mt-28"
                aria-labelledby="audience-title"
              >
                <hr class="rule-thick" />
                <h2
                  id="audience-title"
                  tabindex="-1"
                  class="mt-6 font-display text-hed-2 m-0"
                >
                  {{ p.service.audienceTitle }}
                </h2>
                <p class="dek measure-wide mt-5 m-0">{{ p.service.audienceBody }}</p>

                <div class="mt-10 overflow-x-auto">
                  <table class="table-press min-w-[38rem]">
                    <caption>
                      This pillar beside the other six
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col" class="w-12">No.</th>
                        <th scope="col">Pillar</th>
                        <th scope="col">Engagement</th>
                        <th scope="col">Starts with</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (row of glance; track row.slug) {
                        <tr [attr.aria-current]="row.slug === p.service.slug ? 'true' : null">
                          <td class="folio">{{ row.index }}</td>
                          <th scope="row">
                            @if (row.slug === p.service.slug) {
                              <span [style.color]="p.ink">{{ row.title }} (this page)</span>
                            } @else {
                              <a [routerLink]="['/pillars', row.slug]" class="link">{{
                                row.title
                              }}</a>
                            }
                          </th>
                          <td>{{ row.engagement }}</td>
                          <td>{{ row.start }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>

              <!-- ===== QUESTIONS ===== -->
              <section
                id="questions"
                data-toc-section
                class="mt-20 scroll-mt-28"
                aria-labelledby="questions-title"
              >
                <hr class="rule-thick" />
                <h2
                  id="questions-title"
                  tabindex="-1"
                  class="mt-6 font-display text-hed-2 m-0"
                >
                  Questions people actually ask
                </h2>
                <div class="mt-8 measure-wide">
                  @for (faq of p.service.faqs; track faq.q) {
                    <details class="faq-item">
                      <summary class="faq-summary">
                        <span>{{ faq.q }}</span>
                        <span class="faq-sign" aria-hidden="true">+</span>
                      </summary>
                      <p class="copy-tight pb-5 m-0">{{ faq.a }}</p>
                    </details>
                  }
                </div>
              </section>

              <!-- ===== CLOSE ===== -->
              <section class="mt-20" aria-labelledby="close-title">
                <hr class="rule-thick" />
                <div class="mt-7 grid gap-x-10 gap-y-7 md:grid-cols-12">
                  <div class="md:col-span-8">
                    <h2 id="close-title" class="font-display text-hed-2 text-balance m-0">
                      {{ p.service.ctaTitleA }}
                      <span [style.color]="p.ink">{{ p.service.ctaTitleB }}</span>
                    </h2>
                    <p class="copy measure-wide mt-5 m-0">{{ p.service.ctaBody }}</p>
                    <div class="mt-7 flex flex-wrap gap-3">
                      <a routerLink="/contact" class="btn">{{ p.service.heroCta }}</a>
                      <a [href]="'mailto:' + email" class="btn btn-ghost">Email directly</a>
                    </div>
                  </div>
                  <div class="md:col-span-4">
                    <p class="kicker m-0">Footnote</p>
                    <p class="copy-tight mt-2 m-0">{{ p.service.footnote }}</p>
                  </div>
                </div>
              </section>

              <!-- ===== PREV / NEXT ===== -->
              <nav class="mt-20" aria-label="Other pillars">
                <hr class="rule" />
                <div class="grid gap-x-10 gap-y-6 pt-6 sm:grid-cols-2">
                  @if (neighbours().prev; as prev) {
                    <a
                      [routerLink]="['/pillars', prev.service.slug]"
                      class="link-quiet group block"
                    >
                      <span class="kicker">Previous pillar</span>
                      <span class="mt-2 block font-display text-hed-4 group-hover:text-oxide"
                        >{{ prev.service.index }} &#183; {{ prev.service.cardTitle }}</span
                      >
                    </a>
                  }
                  @if (neighbours().next; as next) {
                    <a
                      [routerLink]="['/pillars', next.service.slug]"
                      class="link-quiet group block sm:text-right"
                    >
                      <span class="kicker">Next pillar</span>
                      <span class="mt-2 block font-display text-hed-4 group-hover:text-oxide"
                        >{{ next.service.index }} &#183; {{ next.service.cardTitle }}</span
                      >
                    </a>
                  }
                </div>
              </nav>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="shell route-enter py-24">
        <h1 class="font-display text-hed-2 m-0">That pillar is not in the index.</h1>
        <p class="copy mt-5 measure m-0">
          The address does not match any of the seven pillars. The full index is on the front page.
        </p>
        <p class="mt-7 m-0"><a routerLink="/" class="btn">Back to the index</a></p>
      </div>
    }
  `,
})
export class PillarComponent implements AfterViewInit, OnDestroy {
  /** Bound from the :slug route parameter by withComponentInputBinding(). */
  readonly slug = input<string>("");

  private readonly seo = inject(SeoService);
  private readonly zone = inject(NgZone);

  protected readonly toc = TOC;
  protected readonly email = EMAIL;
  protected readonly active = signal<string>(TOC[0]!.id);

  protected readonly pillar = computed(() => pillarFor(this.slug()));
  protected readonly neighbours = computed(() => pillarNeighbours(this.slug()));

  /** Only metrics with a real, publishable value. Pending entries render nothing. */
  protected readonly figures = computed(() =>
    (this.pillar()?.service.metrics ?? []).filter((m) => !m.pending && m.value.trim().length > 0),
  );

  protected readonly leadCaption = computed(() => {
    const station = this.pillar()?.station;
    return station ? `${station.chapter}. ${station.line}` : undefined;
  });

  /** The same comparison table on every article, with this page marked. */
  protected readonly glance = PILLAR_ROWS;

  private onScroll?: () => void;

  constructor() {
    effect(() => {
      const p = this.pillar();
      if (!p) {
        this.seo.apply({
          title: "Pillar not found",
          description: "The requested pillar is not part of the seven-pillar index.",
          path: "/pillars",
        });
        return;
      }
      this.seo.apply({
        title: p.service.metaTitle,
        description: `${p.service.standfirst} ${p.service.cardBody}`.slice(0, 300),
        path: `/pillars/${p.service.slug}`,
        image: p.image,
      });
    });
  }

  protected pad(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }

  protected jump(event: Event, id: string): void {
    event.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const heading = el.querySelector<HTMLElement>("h2");
    heading?.focus({ preventScroll: true });
    this.active.set(id);
    history.replaceState(null, "", `#${id}`);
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
          this.spy();
        });
      };
      window.addEventListener("scroll", this.onScroll, { passive: true });
      this.spy();
    });
  }

  /** Marks the section whose top has most recently passed under the masthead. */
  private spy(): void {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-toc-section]"),
    );
    if (sections.length === 0) return;
    const line = 140;
    let current = sections[0]!.id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    }
    if (current !== this.active()) this.zone.run(() => this.active.set(current));
  }

  ngOnDestroy(): void {
    if (this.onScroll && typeof window !== "undefined") {
      window.removeEventListener("scroll", this.onScroll);
    }
  }
}

