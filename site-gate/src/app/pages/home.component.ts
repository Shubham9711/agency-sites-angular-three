import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

import { Director } from '../core/director';
import { mediaSignal } from '../core/media';
import { SmoothScrollService } from '../core/smooth-scroll.service';
import { GateService } from '../core/gate.service';
import { crop, PORTRAIT } from '../core/img';
import { FieldComponent } from '../ui/field.component';
import { MarqueeComponent } from '../ui/marquee.component';
import { SERVICES } from '../data/services';
import { STATIONS } from '../data/story';
import {
  ADDRESS,
  EMAIL,
  FAQS,
  GENAI_PLAYLIST,
  HOME_DESCRIPTION,
  INDUSTRIES,
  LINKEDIN,
  MISSION,
  PHONE,
  PHONE_HREF,
  PRINCIPLES,
  PROCESS,
  REGIONS,
  STATS,
  TAGLINE,
  TEAM,
  TICKER,
  VALUES,
  VISION,
} from '../data/site';

interface Member {
  name: string;
  role: string;
  body: string;
  skills: string[];
  linkedin?: string;
}

/** site.ts builds TEAM as two object literals and only one carries a
 *  linkedin key, so the inferred union needs widening before the template
 *  can ask for the optional field. */
const TEAM_LIST: Member[] = TEAM as Member[];

/** "The usual arrangement" versus how this firm works. Every right-hand
 *  statement is lifted from the canonical service records, not invented. */
const LEDGER = [
  {
    old: 'You pay for a deck and a verbal promise.',
    ours: 'A written report with the project plan, timelines, milestones and a cost analysis, before the work starts.',
  },
  {
    old: 'The consultancy keeps the knowledge and you keep the invoice.',
    ours: 'Training, documentation and mentoring so your team owns what we built. It is a named step, not a favour.',
  },
  {
    old: 'Code and hosting stay with the agency.',
    ours: 'You own the repository and the hosting accounts. No hostage hosting, no mystery renewals.',
  },
  {
    old: 'Ad accounts are opened in the agency name.',
    ours: 'You own the ad accounts. Media spend is paid by you, directly to the platforms.',
  },
  {
    old: 'The roadmap only works if you keep paying for it.',
    ours: 'Fixed-fee discovery sprints. The ranked roadmap is yours to keep and act on, with or without us.',
  },
  {
    old: 'Maintenance gets quoted once something has already broken.',
    ours: 'A free health check first. You keep the report whether or not you take the contract.',
  },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FieldComponent, MarqueeComponent],
  template: `
    <app-field driver="gate" />

    <div class="relative z-10" #root>
      <!-- ============================== HERO ============================= -->
      <section id="gate" class="relative flex min-h-[100svh] flex-col justify-between overflow-hidden">
        <div class="shell flex flex-1 flex-col justify-center pt-32 pb-16">
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2" data-rise-group data-drift="-0.11">
            <span class="machine" data-rise>[&nbsp;Gurugram&nbsp;&#47;&nbsp;IN&nbsp;]</span>
            <span class="machine" data-rise>Seven regions</span>
            <span class="machine" data-rise>Selective intake</span>
          </div>

          <h1
            class="display mt-9 max-w-5xl text-[clamp(2.75rem,8.4vw,7.75rem)] text-bone"
            data-split
          >
            Most consultancies sell you the deck.
            <em class="display-em">We show you the floor.</em>
          </h1>

          <div class="mt-12 grid max-w-5xl gap-10 md:grid-cols-[1.1fr_1fr]" data-rise-group data-drift="0.07">
            <p class="max-w-md text-[0.9375rem] leading-relaxed text-haze" data-rise>
              {{ vision }}
            </p>
            <div class="flex flex-wrap items-start gap-3" data-rise>
              <button
                type="button"
                class="btn btn-signal"
                data-magnet
                data-cursor="Write"
                (click)="jump('contact')"
              >
                <span class="magnet-inner">Start a conversation</span>
              </button>
              <button type="button" class="btn" data-magnet data-cursor="Look" (click)="jump('services')">
                <span class="magnet-inner">The seven pillars</span>
              </button>
            </div>
          </div>
        </div>

        <div class="shell rule-t flex items-center justify-between gap-6 py-5">
          <p class="machine">{{ tagline }}</p>
          <p class="machine hidden sm:block" aria-hidden="true">Scroll</p>
        </div>
      </section>

      <!-- ============================ REGIONS =========================== -->
      <section class="rule-b bg-void py-7" aria-label="Regions served">
        <app-marquee [items]="regions" [speed]="30" />
      </section>

      <!-- ============================= THE FIRM ========================= -->
      <section id="firm" class="bg-void py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <p class="machine">[&nbsp;01&nbsp;] The firm</p>

          <div class="mt-10 grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
            <div>
              <h2 class="display text-[clamp(2rem,5.6vw,4.25rem)] text-bone" data-split>
                A technology partner that treats
                <em class="display-em">governance as part of the build.</em>
              </h2>

              <div class="mt-10 max-w-2xl" data-rise-group>
                <p class="machine mb-4" data-rise>Mission</p>
                <p class="text-[1.0625rem] leading-relaxed text-haze" data-rise>{{ mission }}</p>
                <p class="machine mt-10 mb-4" data-rise>Industries</p>
                <ul class="flex flex-wrap gap-2" data-rise>
                  @for (ind of industries; track ind) {
                    <li class="machine-lg border border-iron px-3 py-2 text-smoke">{{ ind }}</li>
                  }
                </ul>
              </div>
            </div>

            <div class="rule-t pt-8 lg:border-t-0 lg:pt-0" data-rise-group data-depth="44">
              <p class="machine mb-7" data-rise>Values</p>
              <ol class="flex flex-col">
                @for (v of values; track v; let i = $index) {
                  <li class="rule-b flex items-baseline gap-5 py-4" data-rise>
                    <span class="machine w-7 shrink-0 tabular-nums">{{ pad(i + 1) }}</span>
                    <span class="text-base text-bone">{{ v }}</span>
                  </li>
                }
              </ol>
            </div>
          </div>
        </div>
      </section>

      <!-- ============================== PILLARS ========================= -->
      <section id="services" class="rule-t bg-void py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <div class="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p class="machine">[&nbsp;02&nbsp;] Seven pillars</p>
              <h2 class="display mt-8 max-w-3xl text-[clamp(2rem,5.6vw,4.25rem)] text-bone" data-split>
                One team. Seven rooms you can stand in.
              </h2>
            </div>
            <p class="max-w-xs text-sm leading-relaxed text-smoke" data-rise-group>
              <span data-rise
                >Engagements start small and specific: a cohort, a sprint, an audit. Every pillar has
                its own page with the deliverables and the commercials written down.</span
              >
            </p>
          </div>

          <ul class="mt-16 rule-t" data-rise-group>
            @for (s of services; track s.slug) {
              <li class="rule-b" data-rise>
                <a
                  class="pillar group grid gap-6 px-1 py-9 md:grid-cols-[5rem_1fr_1.1fr_auto] md:items-start md:gap-10 md:px-6"
                  [routerLink]="['/services', s.slug]"
                  [attr.data-cursor]="'Open ' + s.index"
                >
                  <div class="flex items-center gap-4 md:block">
                    <span class="display block text-[2.25rem] leading-none text-steel">{{ s.index }}</span>
                    @if (s.isNew) {
                      <span class="machine mt-3 block text-signal">New</span>
                    }
                  </div>

                  <div>
                    <p class="machine mb-3">{{ s.label }}</p>
                    <h3 class="display text-[clamp(1.5rem,3.4vw,2.5rem)] text-bone">{{ s.cardTitle }}</h3>
                    <span class="pillar-mark mt-4 max-w-[7rem]"></span>
                  </div>

                  <p class="max-w-md text-sm leading-relaxed text-haze">{{ s.cardBody }}</p>

                  <div class="flex flex-col gap-2 md:items-end">
                    @for (b of s.cardBullets; track b) {
                      <span class="machine-lg text-smoke">{{ b }}</span>
                    }
                    <span class="machine mt-3 text-signal"
                      >{{ s.cardLink }} <span aria-hidden="true">&#8594;</span></span
                    >
                  </div>
                </a>
              </li>
            }
          </ul>
        </div>
      </section>

      <!-- ============================== ROOMS =========================== -->
      <section
        id="rooms"
        class="relative rule-t bg-void"
        #roomsSection
        [style.height]="wide() ? stations.length * 90 + 'vh' : 'auto'"
      >
        <div [class]="wide() ? 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden' : 'py-[clamp(4rem,10vh,8rem)]'">
          <div class="shell w-full">
            <div class="flex items-center justify-between gap-6">
              <p class="machine">[&nbsp;03&nbsp;] The floor</p>
              @if (wide()) {
                <p class="machine tabular-nums text-haze">
                  {{ pad(room() + 1) }}&nbsp;&#47;&nbsp;{{ pad(stations.length) }}
                </p>
              }
            </div>

            <div [class]="wide() ? 'relative mt-10 h-[62vh]' : 'mt-10 flex flex-col gap-20'">
              @for (st of stations; track st.slug; let i = $index) {
                <article
                  [class]="
                    wide()
                      ? 'absolute inset-0 grid grid-cols-[1.35fr_auto] items-center gap-14 transition-[opacity,transform] duration-700'
                      : 'grid gap-8'
                  "
                  [style.opacity]="wide() ? (i === room() ? '1' : '0') : '1'"
                  [style.transform]="wide() ? (i === room() ? 'translateY(0)' : 'translateY(18px)') : 'none'"
                  [attr.inert]="wide() && i !== room() ? '' : null"
                >
                  <div class="min-w-0">
                    <p class="machine">
                      {{ st.n }}&nbsp;&#47;&nbsp;{{ st.chapter }}
                    </p>
                    <h3 class="display mt-6 max-w-2xl text-[clamp(1.75rem,4.6vw,3.5rem)] text-bone">
                      {{ st.line }}
                    </h3>
                    <ul class="mt-8 flex max-w-xl flex-col gap-3">
                      @for (beat of st.beats; track beat) {
                        <li class="flex gap-4">
                          <span class="machine mt-1.5 shrink-0 text-ash" aria-hidden="true">&#8212;</span>
                          <span class="text-sm leading-relaxed text-haze">{{ beat }}</span>
                        </li>
                      }
                    </ul>
                    <p class="mt-7 max-w-xl text-[0.9375rem] leading-relaxed text-bone">{{ st.bridge }}</p>
                    <a
                      class="machine link-draw mt-8 inline-block text-signal"
                      [routerLink]="['/services', st.slug]"
                      [attr.data-cursor]="'Open'"
                      >{{ st.cta }} <span aria-hidden="true">&#8594;</span></a
                    >
                  </div>

                  @if (st.image) {
                    <figure [class]="wide() ? 'shrink-0' : ''">
                      <div
                        [class]="wide() ? 'frame h-[52vh]' : 'frame w-full'"
                        [style.aspect-ratio]="portraitRatio"
                      >
                        @if (!wide() || near(i)) {
                          <img
                            [src]="shot(st.image.src)"
                            [alt]="st.image.alt"
                            [width]="960"
                            [height]="1200"
                            loading="lazy"
                            decoding="async"
                          />
                        }
                      </div>
                      <figcaption class="machine mt-3">{{ st.image.credit }}</figcaption>
                    </figure>
                  }
                </article>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- ============================= APPROACH ========================= -->
      <section id="approach" class="rule-t bg-void" #approachSection>
        <div class="shell py-[clamp(5rem,13vh,10rem)]">
          <p class="machine">[&nbsp;04&nbsp;] The method</p>
          <h2 class="display mt-8 max-w-3xl text-[clamp(2rem,5.6vw,4.25rem)] text-bone" data-split>
            Five steps, and we are judged on the last two.
          </h2>

          <div class="mt-16 grid gap-14 lg:grid-cols-[22rem_1fr] lg:gap-20">
            <div class="hidden lg:block">
              <div class="sticky top-[22vh]">
                <p class="display text-[clamp(5rem,13vw,11rem)] leading-none text-bone tabular-nums">
                  {{ process[step()].number }}
                </p>
                <p class="machine-lg mt-5 text-bone">{{ process[step()].name }}</p>
                <p class="machine mt-3">{{ process[step()].tag }}</p>
                <p class="mt-8 max-w-xs text-sm leading-relaxed text-haze">
                  {{ process[step()].caption }}
                </p>
                <div class="rule-t mt-8 flex gap-1.5 pt-6" aria-hidden="true">
                  @for (p of process; track p.number; let i = $index) {
                    <span
                      class="h-px flex-1 transition-colors duration-500"
                      [style.background-color]="i <= step() ? '#ff5a1f' : '#262626'"
                    ></span>
                  }
                </div>
              </div>
            </div>

            <ol class="flex flex-col" data-rise-group>
              @for (p of process; track p.number; let i = $index) {
                <li class="rule-t py-10" data-rise>
                  <div class="grid gap-5 md:grid-cols-[6rem_1fr]">
                    <div>
                      <p class="display text-[2.5rem] leading-none text-steel tabular-nums lg:hidden">
                        {{ p.number }}
                      </p>
                      <p class="machine mt-2 lg:mt-0">{{ p.tag }}</p>
                    </div>
                    <div>
                      <h3 class="display text-[clamp(1.5rem,3.2vw,2.25rem)] text-bone">{{ p.caption }}</h3>
                      <p class="mt-5 max-w-xl text-sm leading-relaxed text-haze">{{ p.body }}</p>
                      <p class="machine mt-6 text-smoke">{{ p.chips }}</p>
                    </div>
                  </div>
                </li>
              }
            </ol>
          </div>
        </div>

        <div class="rule-t rule-b bg-void py-5" aria-label="The method, in short">
          <app-marquee [items]="ticker" [speed]="-22" [tone]="'mono'" />
        </div>
      </section>

      <!-- ============================== STATS =========================== -->
      <section class="bg-void py-[clamp(5rem,13vh,10rem)]" #statsSection>
        <div class="shell">
          <p class="machine">[&nbsp;05&nbsp;] The team, by the numbers</p>

          <dl class="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4" data-rise-group data-depth="-26">
            @for (s of stats; track s.label; let i = $index) {
              <!-- flex-col-reverse so the figure reads first on screen while the
                   term still precedes its description in the markup. -->
              <div class="rule-t flex flex-col-reverse pt-6" data-rise>
                <dt class="mt-5 max-w-[16rem] text-sm leading-relaxed text-haze">{{ s.label }}</dt>
                <dd class="display text-[clamp(3.5rem,7vw,5.5rem)] leading-none text-bone tabular-nums">
                  {{ counters[i]() }}<span class="text-steel">{{ s.suffix }}</span>
                </dd>
              </div>
            }
          </dl>

          <p class="machine-lg mt-12 max-w-2xl leading-relaxed text-smoke">
            These four numbers describe our team and our reach. They are not client results. We have no
            client performance figures we are permitted to publish, and we will not print numbers we
            cannot stand behind.
          </p>
        </div>
      </section>

      <!-- ============================ PRINCIPLES ======================== -->
      <section class="rule-t bg-void py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <p class="machine">[&nbsp;06&nbsp;] Three things we hold to</p>
          <div class="mt-14 grid gap-12 md:grid-cols-3 md:gap-10" data-rise-group>
            @for (p of principles; track p.num) {
              <div class="rule-t pt-7" data-rise>
                <p class="machine text-signal">{{ p.num }}</p>
                <h3 class="display mt-6 text-[clamp(1.5rem,2.6vw,2rem)] text-bone">{{ p.title }}</h3>
                <p class="mt-5 text-sm leading-relaxed text-haze">{{ p.body }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- ============================== LEDGER ========================== -->
      <section class="rule-t bg-pitch py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <p class="machine">[&nbsp;07&nbsp;] The usual arrangement, and ours</p>
          <h2 class="display mt-8 max-w-3xl text-[clamp(2rem,5.6vw,4.25rem)] text-bone" data-split>
            The difference is what you keep when we leave.
          </h2>

          <div class="mt-14 rule-t" data-rise-group>
            <div class="hidden grid-cols-2 gap-10 py-5 md:grid">
              <p class="machine">The usual arrangement</p>
              <p class="machine text-signal">How we work</p>
            </div>
            @for (row of ledger; track row.old) {
              <div class="rule-t grid gap-6 py-8 md:grid-cols-2 md:gap-10" data-rise>
                <p class="max-w-md text-sm leading-relaxed text-smoke line-through decoration-steel">
                  {{ row.old }}
                </p>
                <p class="max-w-md text-[0.9375rem] leading-relaxed text-bone">{{ row.ours }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- ============================== PROOF =========================== -->
      <section id="proof" class="rule-t bg-void py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <p class="machine">[&nbsp;08&nbsp;] Proof, and the absence of it</p>

          <div class="mt-10 grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
            <div>
              <h2 class="display max-w-2xl text-[clamp(2rem,5.6vw,4.25rem)] text-bone" data-split>
                We have no logo wall. Here is why, and here is what you can check instead.
              </h2>

              <div class="mt-10 flex max-w-2xl flex-col gap-5 text-[0.9375rem] leading-relaxed text-haze" data-rise-group>
                <p data-rise>
                  There are no published case studies on this site, no client logos and no performance
                  figures. That is not modesty and it is not an oversight.
                </p>
                <p data-rise>
                  Most of the delivery behind this firm sits in financial services and healthcare. In
                  those industries the client data, the models and the outcomes are confidential, and
                  the engagement terms say so. Naming the client or printing the uplift would breach
                  that. So our written case studies describe method rather than names, and the numbers
                  stay with the client.
                </p>
                <p data-rise class="text-bone">
                  Anyone can publish a grid of famous logos. You should assume a firm that does is
                  either much larger than this one, or taking a liberty.
                </p>
              </div>
            </div>

            <div data-rise-group>
              <p class="machine mb-7" data-rise>Checkable today</p>
              <ul class="flex flex-col">
                <li class="rule-t py-7" data-rise>
                  <h3 class="display text-[1.5rem] text-bone">The teaching is public</h3>
                  <p class="mt-3 text-sm leading-relaxed text-haze">
                    Our GenAI training curriculum is on YouTube in full. Judge the style before you book
                    a cohort.
                  </p>
                  <a
                    class="machine link-draw mt-5 inline-block text-signal"
                    [href]="playlist"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Watch"
                    >Open the playlist <span aria-hidden="true">&#8599;</span></a
                  >
                </li>
                <li class="rule-t py-7" data-rise>
                  <h3 class="display text-[1.5rem] text-bone">The people are named</h3>
                  <p class="mt-3 text-sm leading-relaxed text-haze">
                    Two consultants, both named on this page with their actual backgrounds. One profile
                    is on LinkedIn and can be checked against what we claim.
                  </p>
                  <a
                    class="machine link-draw mt-5 inline-block text-signal"
                    [href]="linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Check"
                    >Open LinkedIn <span aria-hidden="true">&#8599;</span></a
                  >
                </li>
                <li class="rule-t rule-b py-7" data-rise>
                  <h3 class="display text-[1.5rem] text-bone">The health check is free</h3>
                  <p class="mt-3 text-sm leading-relaxed text-haze">
                    The AMC audit of versions, vulnerabilities, backups and monitoring gaps costs
                    nothing, and you keep the report whether or not you sign anything. That is the
                    cheapest way to find out whether we are any good.
                  </p>
                  <a
                    class="machine link-draw mt-5 inline-block text-signal"
                    routerLink="/services/amc-digital-products"
                    data-cursor="Open"
                    >Read the AMC terms <span aria-hidden="true">&#8594;</span></a
                  >
                </li>
              </ul>

              <!--
                ====================================================================
                PLACEHOLDER: real proof goes here.

                When a client gives written permission to be named, add an entry
                below with: client or sector, the dated engagement, the specific
                measure, the baseline, and who verified it. Until then this block
                stays empty on purpose. Do not fill it with a logo grid, a
                testimonial without a name, or a percentage nobody can source.

                The same rule governs the 'metrics' arrays in
                src/app/data/services.ts: entries flagged 'pending: true' render
                nothing at all, not a zero and not a dash.
                ====================================================================
              -->
            </div>
          </div>
        </div>
      </section>

      <!-- =============================== TEAM =========================== -->
      <section id="team" class="rule-t bg-void py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <p class="machine">[&nbsp;09&nbsp;] Who you would actually work with</p>

          <div class="mt-14 grid gap-12 md:grid-cols-2 md:gap-16" data-rise-group>
            @for (m of team; track m.name) {
              <article class="rule-t pt-8" data-rise>
                <h3 class="display text-[clamp(1.75rem,3.4vw,2.5rem)] text-bone">{{ m.name }}</h3>
                <p class="machine mt-4 text-signal">{{ m.role }}</p>
                <p class="mt-6 max-w-md text-[0.9375rem] leading-relaxed text-haze">{{ m.body }}</p>
                <ul class="mt-7 flex flex-wrap gap-2">
                  @for (sk of m.skills; track sk) {
                    <li class="machine-lg border border-iron px-3 py-2 text-smoke">{{ sk }}</li>
                  }
                </ul>
                @if (m.linkedin) {
                  <a
                    class="machine link-draw mt-7 inline-block text-haze hover:text-bone"
                    [href]="m.linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    [attr.aria-label]="'LinkedIn profile for ' + m.name"
                    data-cursor="Check"
                    >LinkedIn <span aria-hidden="true">&#8599;</span></a
                  >
                }
              </article>
            }
          </div>

          <!-- FAQs -->
          <div class="mt-[clamp(4rem,9vh,7rem)]">
            <p class="machine">Questions we are asked first</p>
            <ul class="mt-9 rule-t" data-rise-group>
              @for (f of faqs; track f.q; let i = $index) {
                <li class="rule-b" data-rise>
                  <h3>
                    <button
                      type="button"
                      class="flex w-full items-start justify-between gap-6 py-6 text-left"
                      [attr.aria-expanded]="open() === i"
                      [attr.aria-controls]="'faq-' + i"
                      [id]="'faq-btn-' + i"
                      (click)="open.set(open() === i ? -1 : i)"
                    >
                      <span class="max-w-2xl text-[1.0625rem] text-bone">{{ f.q }}</span>
                      <span
                        class="machine mt-1 shrink-0 transition-colors duration-300"
                        [style.color]="open() === i ? '#ff5a1f' : '#6d6d6d'"
                        aria-hidden="true"
                      >
                        @if (open() === i) {
                          &#8722;
                        } @else {
                          &#43;
                        }
                      </span>
                    </button>
                  </h3>
                  <div
                    class="acc-panel"
                    [attr.data-open]="open() === i"
                    [id]="'faq-' + i"
                    role="region"
                    [attr.aria-labelledby]="'faq-btn-' + i"
                  >
                    <div class="acc-clip">
                      <p class="max-w-2xl pb-7 text-sm leading-relaxed text-haze">{{ f.a }}</p>
                    </div>
                  </div>
                </li>
              }
            </ul>
          </div>
        </div>
      </section>

      <!-- ============================= CONTACT ========================== -->
      <section id="contact" class="rule-t bg-pitch py-[clamp(5rem,13vh,10rem)]">
        <div class="shell">
          <p class="machine">[&nbsp;10&nbsp;] The admission</p>

          <div class="mt-10 grid gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
            <div>
              <h2 class="display max-w-2xl text-[clamp(2.25rem,6.2vw,5rem)] text-bone" data-split>
                We are selective. <em class="display-em">Say what you need.</em>
              </h2>
              <div class="mt-9 flex max-w-xl flex-col gap-5 text-[0.9375rem] leading-relaxed text-haze" data-rise-group>
                <p data-rise>
                  We take on a deliberately small number of engagements so each one gets real time and
                  real attention. That is the only scarcity on this page, and it is the truthful kind.
                </p>
                <p data-rise>
                  Tell us what your team does all day, or just describe the problem. You will get a shape,
                  a timeline and a price, and a straight answer if we think the work is not worth doing.
                </p>
              </div>

              <dl class="mt-12 flex flex-col gap-5" data-rise-group>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 pt-5" data-rise>
                  <dt class="machine w-24">Email</dt>
                  <dd><a class="link-draw text-bone" [href]="mailtoPlain">{{ email }}</a></dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 pt-5" data-rise>
                  <dt class="machine w-24">Phone</dt>
                  <dd><a class="link-draw text-bone" [href]="phoneHref">{{ phone }}</a></dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 pt-5" data-rise>
                  <dt class="machine w-24">Studio</dt>
                  <dd class="max-w-sm text-sm text-haze">{{ address }}</dd>
                </div>
              </dl>
            </div>

            <form class="flex flex-col gap-7" novalidate (submit)="send($event)" data-rise-group>
              <div data-rise>
                <label class="machine block" for="c-name">Your name</label>
                <input
                  id="c-name"
                  class="field mt-2"
                  type="text"
                  name="name"
                  autocomplete="name"
                  [value]="name()"
                  [attr.aria-invalid]="errName() ? 'true' : null"
                  [attr.aria-describedby]="errName() ? 'e-name' : null"
                  (input)="name.set($any($event.target).value)"
                />
                @if (errName()) {
                  <p id="e-name" class="machine mt-2 text-signal">Please tell us your name.</p>
                }
              </div>

              <div data-rise>
                <label class="machine block" for="c-email">Email</label>
                <input
                  id="c-email"
                  class="field mt-2"
                  type="email"
                  name="email"
                  autocomplete="email"
                  [value]="mail()"
                  [attr.aria-invalid]="errMail() ? 'true' : null"
                  [attr.aria-describedby]="errMail() ? 'e-email' : null"
                  (input)="mail.set($any($event.target).value)"
                />
                @if (errMail()) {
                  <p id="e-email" class="machine mt-2 text-signal">
                    That does not look like an email address.
                  </p>
                }
              </div>

              <div data-rise>
                <label class="machine block" for="c-interest">What is this about</label>
                <select
                  id="c-interest"
                  class="field mt-2"
                  name="interest"
                  (change)="interest.set($any($event.target).value)"
                >
                  @for (s of services; track s.slug) {
                    <option [value]="s.cardTitle">{{ s.cardTitle }}</option>
                  }
                  <option value="Something else">Something else</option>
                </select>
              </div>

              <div data-rise>
                <label class="machine block" for="c-message">The problem, in your words</label>
                <textarea
                  id="c-message"
                  class="field mt-2 resize-y"
                  name="message"
                  rows="5"
                  [value]="message()"
                  [attr.aria-invalid]="errMessage() ? 'true' : null"
                  [attr.aria-describedby]="errMessage() ? 'e-message' : null"
                  (input)="message.set($any($event.target).value)"
                ></textarea>
                @if (errMessage()) {
                  <p id="e-message" class="machine mt-2 text-signal">
                    A sentence or two is enough, but we need something to go on.
                  </p>
                }
              </div>

              <div class="flex flex-col gap-4" data-rise>
                <button type="submit" class="btn btn-signal self-start" data-magnet data-cursor="Send">
                  <span class="magnet-inner">Open the email</span>
                </button>
                <p class="machine-lg leading-relaxed text-smoke">
                  This site has no backend and no database. Pressing the button validates what you typed
                  and then opens a pre-filled message in your own email client, addressed to
                  {{ email }}. Nothing is sent or stored by this page. If your browser does not open a
                  mail client, write to us directly at that address.
                </p>
                <p class="machine" role="status" aria-live="polite">{{ status() }}</p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly services = SERVICES;
  readonly stations = STATIONS;
  readonly regions = REGIONS;
  readonly industries = INDUSTRIES;
  readonly ticker = TICKER;
  readonly values = VALUES;
  readonly principles = PRINCIPLES;
  readonly process = PROCESS;
  readonly stats = STATS;
  readonly faqs = FAQS;
  readonly ledger = LEDGER;
  readonly team = TEAM_LIST;
  readonly tagline = TAGLINE;
  readonly vision = VISION;
  readonly mission = MISSION;
  readonly address = ADDRESS;
  readonly email = EMAIL;
  readonly phone = PHONE;
  readonly phoneHref = PHONE_HREF;
  readonly playlist = GENAI_PLAYLIST;
  readonly linkedin = LINKEDIN;
  readonly mailtoPlain = `mailto:${EMAIL}`;
  readonly portraitRatio = `${PORTRAIT.w} / ${PORTRAIT.h}`;

  wide = mediaSignal('(min-width: 1024px)');
  room = signal(0);
  step = signal(0);
  open = signal(-1);
  counters = STATS.map(() => signal(0));

  name = signal('');
  mail = signal('');
  interest = signal(SERVICES[0].cardTitle);
  message = signal('');
  touched = signal(false);
  status = signal('');

  @ViewChild('root') root?: ElementRef<HTMLElement>;
  @ViewChild('roomsSection') roomsSection?: ElementRef<HTMLElement>;
  @ViewChild('approachSection') approachSection?: ElementRef<HTMLElement>;
  @ViewChild('statsSection') statsSection?: ElementRef<HTMLElement>;

  private readonly scroller = inject(SmoothScrollService);
  private readonly gate = inject(GateService);
  private readonly titleSvc = inject(Title);
  private readonly metaSvc = inject(Meta);
  private dir?: Director;
  private gone = false;

  // ---------------------------------------------------------------- helpers
  pad(n: number): string {
    return n < 10 ? `0${n}` : String(n);
  }

  near(i: number): boolean {
    return Math.abs(i - this.room()) <= 1;
  }

  shot(src: string): string {
    return crop(src, PORTRAIT);
  }

  jump(fragment: string): void {
    this.scroller.scrollToId(fragment);
  }

  // ------------------------------------------------------------------ form
  errName = () => this.touched() && this.name().trim().length < 2;
  errMail = () => this.touched() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.mail().trim());
  errMessage = () => this.touched() && this.message().trim().length < 10;

  send(event: Event): void {
    event.preventDefault();
    this.touched.set(true);

    if (this.errName() || this.errMail() || this.errMessage()) {
      this.status.set('Three fields need attention before the email can be prepared.');
      return;
    }

    const subject = `Enquiry: ${this.interest()}`;
    const body = [
      `Name: ${this.name().trim()}`,
      `Email: ${this.mail().trim()}`,
      `Interest: ${this.interest()}`,
      '',
      this.message().trim(),
    ].join('\r\n');

    const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    this.status.set(`Opening your email client, addressed to ${EMAIL}.`);
    window.location.href = href;
  }

  // --------------------------------------------------------------- lifecycle
  ngOnInit(): void {
    this.titleSvc.setTitle('Northwind Advisory - Helping you design success');
    this.metaSvc.updateTag({ name: 'description', content: HOME_DESCRIPTION });
  }

  async ngAfterViewInit(): Promise<void> {
    // Nothing is primed until the gate has opened, otherwise every entrance
    // would play out behind the closed blades and the visitor would land on a
    // page that has already revealed itself.
    await this.gate.ready();
    if (this.gone) return;

    const dir = new Director();
    this.dir = dir;
    const root = this.root?.nativeElement;
    if (!root) return;

    for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-drift]'))) {
      dir.drift(el, Number(el.dataset['drift']) || 0);
    }
    for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-depth]'))) {
      dir.parallax(el, Number(el.dataset['depth']) || 0);
    }

    for (const h of Array.from(root.querySelectorAll<HTMLElement>('[data-split]'))) {
      dir.headline(h);
    }

    for (const group of Array.from(root.querySelectorAll<HTMLElement>('[data-rise-group]'))) {
      dir.rise(group.querySelectorAll<HTMLElement>('[data-rise]'));
    }

    const rooms = this.roomsSection?.nativeElement;
    if (rooms) {
      const n = this.stations.length;
      dir.track(
        rooms,
        (p) => this.room.set(Math.max(0, Math.min(n - 1, Math.floor(p * n * 0.999)))),
        ['start start', 'end end'],
      );
    }

    const approach = this.approachSection?.nativeElement;
    if (approach) {
      const n = this.process.length;
      dir.track(
        approach,
        (p) => this.step.set(Math.max(0, Math.min(n - 1, Math.floor(p * n * 0.999)))),
        ['start center', 'end end'],
      );
    }

    const statsEl = this.statsSection?.nativeElement;
    if (statsEl) {
      this.stats.forEach((s, i) => {
        dir.count(statsEl, s.value, (v) => this.counters[i].set(v));
      });
    }
  }

  ngOnDestroy(): void {
    this.gone = true;
    this.dir?.destroy();
    this.dir = undefined;
  }
}
