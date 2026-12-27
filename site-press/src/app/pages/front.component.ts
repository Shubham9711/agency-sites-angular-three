import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { FigureComponent } from "../ui/figure.component";
import { RevealDirective } from "../core/reveal.directive";
import { SeoService } from "../core/seo.service";
import { PILLARS } from "../core/press";
import { LEAD_IMAGE, FIRM_IMAGE } from "../data/press-images";
import {
  ADDRESS,
  EMAIL,
  HOME_DESCRIPTION,
  INDUSTRIES,
  MISSION,
  PHONE,
  PHONE_HREF,
  PRINCIPLES,
  PROCESS,
  REGIONS,
  STATS,
  TAGLINE,
  TEAM,
  VISION,
} from "../data/site";

/**
 * The front page. Masthead block, lead photograph, the index of seven pillars
 * (as a scannable table and then as full entries), the method, an honest proof
 * note, and the correspondence block.
 */
@Component({
  selector: "app-front",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FigureComponent, RevealDirective],
  template: `
    <div class="route-enter">
      <!-- ================= MASTHEAD BLOCK ================= -->
      <section class="shell pt-10 md:pt-14" aria-labelledby="lede-title">
        <hr class="rule-thick" />
        <div
          class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-3"
        >
          <p class="kicker kicker-ink m-0">Northwind Advisory &#183; Gurugram, India</p>
          <p class="kicker m-0">Seven pillars &#183; One team</p>
          <p class="kicker m-0 hidden md:block">{{ industriesLine }}</p>
        </div>
        <hr class="rule" />

        <h1 id="lede-title" class="mt-8 font-display text-hed-1 text-balance md:mt-12">
          {{ tagline }}
        </h1>

        <div class="mt-10 grid gap-x-10 gap-y-10 lg:mt-14 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <app-figure
              [image]="lead"
              [priority]="true"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>

          <div class="lg:col-span-5">
            <p class="standfirst measure">{{ description }}</p>
            <hr class="rule my-7" />
            <p class="copy measure">{{ vision }}</p>

            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/contact" class="btn">Start a conversation</a>
              <a href="#index" class="btn btn-ghost">Read the index</a>
            </div>

            <dl class="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-rule pt-7">
              @for (s of stats; track s.label) {
                <div>
                  <dt class="kicker m-0">{{ s.label }}</dt>
                  <dd class="folio-xl m-0 mt-1.5">{{ s.value }}{{ s.suffix }}</dd>
                </div>
              }
            </dl>
          </div>
        </div>
      </section>

      <!-- ================= STANDFIRST / POSITION ================= -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="position-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-8 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="position-title" class="kicker m-0">What this firm is</h2>
          </div>
          <div class="lg:col-span-8">
            <p class="pull text-oxide m-0" [appReveal]="0">
              Most consultancies sell you the deck. We show you the floor.
            </p>
            <div class="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-2">
              <p class="copy m-0">{{ mission }}</p>
              <div class="space-y-5">
                @for (p of principles; track p.num) {
                  <div class="border-t border-rule-soft pt-3">
                    <p class="kicker kicker-ink m-0">{{ p.num }} &#183; {{ p.title }}</p>
                    <p class="copy-tight m-0 mt-1.5">{{ p.body }}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= THE INDEX ================= -->
      <section class="shell mt-20 scroll-mt-28 md:mt-32" id="index" aria-labelledby="index-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-6 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="index-title" class="font-display text-hed-2 m-0">The Index</h2>
          </div>
          <div class="lg:col-span-8">
            <p class="dek measure-wide m-0">
              Seven pillars, each with its own article: what it covers, how the work runs, what it
              costs to start, and the questions people actually ask.
            </p>
          </div>
        </div>

        <!-- Scannable first: the whole offer on one screen, in a table. -->
        <div class="mt-12 overflow-x-auto">
          <table class="table-press min-w-[42rem]">
            <caption>
              At a glance &#8212; engagement shape and starting point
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
              @for (p of pillars; track p.service.slug) {
                <tr>
                  <td class="folio" [style.color]="p.ink">{{ p.service.index }}</td>
                  <th scope="row">
                    <a [routerLink]="['/pillars', p.service.slug]" class="link">{{
                      p.service.cardTitle
                    }}</a>
                  </th>
                  <td>{{ p.service.engagement }}</td>
                  <td>{{ p.service.startingShape }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Then at length: one entry per pillar. -->
        <div class="mt-16 md:mt-20">
          @for (p of pillars; track p.service.slug; let i = $index) {
            <article class="border-t-[3px] border-ink pt-7 pb-12 md:pb-16" [appReveal]="0">
              <div class="grid gap-x-10 gap-y-7 lg:grid-cols-12">
                <div class="lg:col-span-4">
                  @if (p.image) {
                    <app-figure [image]="p.image" sizes="(min-width: 1024px) 32vw, 100vw" />
                  }
                </div>

                <div class="lg:col-span-5">
                  <p class="flex items-baseline gap-4">
                    <span class="folio-xl" [style.color]="p.ink">{{ p.service.index }}</span>
                    <span class="kicker" [style.color]="p.ink">{{ p.service.label }}</span>
                    @if (p.service.isNew) {
                      <span class="kicker border border-rule px-2 py-0.5">New</span>
                    }
                  </p>
                  <h3 class="mt-3 font-display text-hed-3 m-0">
                    <a [routerLink]="['/pillars', p.service.slug]" class="link-quiet hover:text-oxide">{{
                      p.service.cardTitle
                    }}</a>
                  </h3>
                  <p class="copy mt-4 m-0">{{ p.service.cardBody }}</p>
                  <p class="mt-6 m-0">
                    <a [routerLink]="['/pillars', p.service.slug]" class="readon"
                      >{{ p.service.cardLink }} <span aria-hidden="true">&#8594;</span></a
                    >
                  </p>
                </div>

                <div class="lg:col-span-3">
                  <p class="kicker m-0">In this pillar</p>
                  <ul class="mt-3 m-0 list-none space-y-2 p-0">
                    @for (b of p.service.cardBullets; track b) {
                      <li class="copy-tight border-b border-rule-soft pb-2">{{ b }}</li>
                    }
                  </ul>
                  <p class="kicker mt-5 m-0">{{ p.service.engagement }}</p>
                </div>
              </div>
            </article>
          }
        </div>
      </section>

      <!-- ================= THE METHOD ================= -->
      <section
        class="mt-8 scroll-mt-28 bg-paper-2 py-16 md:py-24"
        id="approach"
        aria-labelledby="method-title"
      >
        <div class="shell">
          <hr class="rule-thick" />
          <div class="grid gap-x-10 gap-y-6 pt-8 lg:grid-cols-12">
            <div class="lg:col-span-4">
              <h2 id="method-title" class="font-display text-hed-2 m-0">How an engagement runs</h2>
            </div>
            <div class="lg:col-span-8">
              <p class="dek measure-wide m-0">
                Five steps, the same five every time. You can stop after step two and take the plan
                somewhere else; plenty of the value is already in it.
              </p>
            </div>
          </div>

          <ol class="mt-12 m-0 grid list-none gap-x-8 gap-y-10 p-0 md:grid-cols-2 lg:grid-cols-5">
            @for (step of process; track step.number; let i = $index) {
              <li class="border-t-2 border-ink pt-4" [appReveal]="i * 60">
                <p class="folio-xl m-0">{{ step.number }}</p>
                <h3 class="mt-3 font-display text-hed-4 m-0">{{ step.name }}</h3>
                <p class="copy-tight mt-2 m-0 italic">{{ step.caption }}</p>
                <p class="copy-tight mt-3 m-0">{{ step.body }}</p>
                <p class="kicker mt-4 m-0">{{ step.chips }}</p>
              </li>
            }
          </ol>

          <p class="mt-12 m-0">
            <a routerLink="/firm" class="readon"
              >More on the firm and its people <span aria-hidden="true">&#8594;</span></a
            >
          </p>
        </div>
      </section>

      <!-- ================= PROOF, HONESTLY ================= -->
      <section class="shell mt-20 scroll-mt-28 md:mt-28" id="proof" aria-labelledby="proof-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-8 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <h2 id="proof-title" class="font-display text-hed-2 m-0">
              What we can and cannot show you
            </h2>
          </div>

          <div class="lg:col-span-8">
            <p class="copy measure-wide m-0 dropcap">
              This page carries no client logos, no named case studies, no testimonials and no
              performance figures. That is not modesty and it is not an oversight. The work is in
              financial services, healthcare and education, and the engagements are covered by
              confidentiality: client data and client outcomes stay with the client. Published case
              studies describe method rather than naming names.
            </p>
            <p class="copy measure-wide mt-5 m-0">
              What we can offer instead is checkable. The GenAI curriculum is public, so you can
              judge the teaching before booking anything. The AMC health check produces a written
              report you keep whether or not you sign. A discovery sprint ends in a costed roadmap
              that is yours to take elsewhere. Each pillar page sets out what you get, what it
              costs to start and who owns the result.
            </p>

            <!--
              PLACEHOLDER - PUBLISHABLE PROOF
              ================================
              When the client has written permission to publish a figure, a named
              client or a testimonial, it goes here, and the per-pillar 'metrics'
              entries in src/app/data/services.ts get their 'pending: true' flag
              removed so the figure renders on that article page.
              Nothing is to be written into this slot that cannot be evidenced.
            -->

            <div class="mt-10 border border-rule bg-paper-2 p-6 md:p-8">
              <p class="kicker m-0">The firm in figures</p>
              <p class="copy-tight mt-3 m-0">
                These describe the team, not client results. They are the only numbers on this site.
              </p>
              <dl class="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
                @for (s of stats; track s.label) {
                  <div>
                    <dd class="folio-xl m-0">{{ s.value }}{{ s.suffix }}</dd>
                    <dt class="kicker m-0 mt-2">{{ s.label }}</dt>
                  </div>
                }
              </dl>
            </div>

            <p class="copy-tight mt-6 m-0">
              Delivered across {{ regionsLine }}.
            </p>
          </div>
        </div>
      </section>

      <!-- ================= THE FIRM ================= -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="firm-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-10 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <app-figure
              [image]="firmImage"
              caption="Two people, selectively taken on. Every engagement is run by the people you meet."
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </div>
          <div class="lg:col-span-7">
            <h2 id="firm-title" class="font-display text-hed-2 m-0">The firm is two people</h2>
            <p class="copy mt-5 measure-wide m-0">
              Deliberately selective on volume rather than on size, so every client gets real time
              and real attention. Both names below work on the engagements they sell.
            </p>
            <div class="mt-8 grid gap-x-8 gap-y-8 md:grid-cols-2">
              @for (member of team; track member.name) {
                <div class="border-t-2 border-ink pt-4">
                  <h3 class="font-display text-hed-4 m-0">{{ member.name }}</h3>
                  <p class="kicker m-0 mt-1">{{ member.role }}</p>
                  <p class="copy-tight mt-3 m-0">{{ member.body }}</p>
                </div>
              }
            </div>
            <p class="mt-8 m-0">
              <a routerLink="/firm" class="readon"
                >Mission, values and the full method <span aria-hidden="true">&#8594;</span></a
              >
            </p>
          </div>
        </div>
      </section>

      <!-- ================= CORRESPONDENCE ================= -->
      <section class="shell mt-20 md:mt-28" aria-labelledby="front-contact-title">
        <hr class="rule-thick" />
        <div class="grid gap-x-10 gap-y-8 pt-8 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <h2 id="front-contact-title" class="font-display text-hed-2 m-0 text-balance">
              Tell us which pillar you need, and what is going wrong.
            </h2>
            <p class="copy mt-5 measure-wide m-0">
              Engagements start small and specific: a cohort, a discovery sprint, a health check, a
              books review. The first call costs nothing and usually settles whether there is work
              here at all.
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/contact" class="btn">Start a conversation</a>
              <a [href]="'mailto:' + email" class="btn btn-ghost">Email directly</a>
            </div>
          </div>
          <div class="lg:col-span-5">
            <dl class="m-0 space-y-5">
              <div class="border-t border-rule pt-3">
                <dt class="kicker m-0">Email</dt>
                <dd class="m-0 mt-1"><a class="link" [href]="'mailto:' + email">{{ email }}</a></dd>
              </div>
              <div class="border-t border-rule pt-3">
                <dt class="kicker m-0">Telephone</dt>
                <dd class="m-0 mt-1"><a class="link" [href]="phoneHref">{{ phone }}</a></dd>
              </div>
              <div class="border-t border-rule pt-3">
                <dt class="kicker m-0">Office</dt>
                <dd class="m-0 mt-1 copy-tight">{{ address }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class FrontComponent {
  private readonly seo = inject(SeoService);

  protected readonly pillars = PILLARS;
  protected readonly process = PROCESS;
  protected readonly principles = PRINCIPLES;
  protected readonly stats = STATS;
  protected readonly team = TEAM;
  protected readonly tagline = TAGLINE;
  protected readonly description = HOME_DESCRIPTION;
  protected readonly mission = MISSION;
  protected readonly vision = VISION;
  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly address = ADDRESS;
  protected readonly lead = LEAD_IMAGE;
  protected readonly firmImage = FIRM_IMAGE;
  protected readonly regionsLine = REGIONS.join(", ");
  protected readonly industriesLine = INDUSTRIES.slice(0, 5).join(" / ");

  constructor() {
    this.seo.apply({
      title: "Helping you design success",
      description: HOME_DESCRIPTION,
      path: "/",
      image: LEAD_IMAGE,
    });
  }
}
