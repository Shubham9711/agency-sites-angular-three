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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { Director } from '../core/director';
import { SmoothScrollService } from '../core/smooth-scroll.service';
import { GateService } from '../core/gate.service';
import { BAND, crop } from '../core/img';
import { SERVICES, getService, type Metric, type Service } from '../data/services';
import { getStation } from '../data/story';
import { EMAIL, PHONE, PHONE_HREF, TAGLINE } from '../data/site';

/**
 * One page per pillar, rendering every field of the Service record.
 *
 * The outer @for with `track s.slug` is load-bearing: navigating between
 * pillars must rebuild this subtree, because the split-text utility replaces
 * the text nodes Angular would otherwise try to update in place.
 *
 * Metrics flagged `pending: true` render nothing at all - no zero, no dash,
 * no placeholder. When a pillar has no publishable metric the page says so in
 * words instead of showing an empty frame.
 */
@Component({
  selector: 'app-service',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="relative z-10" #root>
      @for (s of one(); track s.slug) {
        <!-- ============================= HERO ============================ -->
        <section class="rule-b bg-void">
          <div class="shell pt-[clamp(8rem,18vh,12rem)] pb-[clamp(3rem,8vh,6rem)]">
            <nav class="machine flex flex-wrap items-center gap-2" aria-label="Breadcrumb">
              <a class="link-draw hover:text-bone" routerLink="/">Northwind&nbsp;DS</a>
              <span aria-hidden="true">&#47;</span>
              <span class="text-haze">{{ s.cardTitle }}</span>
            </nav>

            <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <p class="machine text-haze">{{ s.kicker }}</p>
              @if (s.isNew) {
                <p class="machine border border-signal px-2.5 py-1 text-signal">New</p>
              }
            </div>

            <h1 class="display mt-8 max-w-5xl text-[clamp(2.5rem,7.4vw,6.5rem)] text-bone" data-split>
              {{ s.titleA }} <em class="display-em">{{ s.titleB }}</em>
            </h1>

            <div class="mt-12 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20" data-rise-group>
              <div data-rise>
                <p class="text-[1.125rem] leading-relaxed text-bone">{{ s.standfirst }}</p>
                <p class="mt-7 max-w-2xl text-[0.9375rem] leading-relaxed text-haze">
                  {{ s.description }}
                </p>
                <div class="mt-10 flex flex-wrap gap-3">
                  <a class="btn btn-signal" [href]="enquiry(s)" data-magnet data-cursor="Write">
                    <span class="magnet-inner">{{ s.heroCta }}</span>
                  </a>
                  <a class="btn" [href]="phoneHref" data-magnet data-cursor="Call">
                    <span class="magnet-inner">{{ phone }}</span>
                  </a>
                </div>
              </div>

              <!-- The record: every commercial field, stated plainly. -->
              <dl class="rule-t pt-7" data-rise>
                <div class="flex flex-wrap items-baseline gap-x-6 gap-y-1 pb-5">
                  <dt class="machine w-28">Pillar</dt>
                  <dd class="text-sm text-bone tabular-nums">
                    {{ s.index }}&nbsp;&#47;&nbsp;{{ total }}
                  </dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5">
                  <dt class="machine w-28">Discipline</dt>
                  <dd class="machine-lg text-bone">{{ s.label }}</dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5">
                  <dt class="machine w-28">Engagement</dt>
                  <dd class="text-sm text-bone">{{ s.engagement }}</dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5">
                  <dt class="machine w-28">Starts as</dt>
                  <dd class="max-w-xs text-sm text-bone">{{ s.startingShape }}</dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5">
                  <dt class="machine w-28">In short</dt>
                  <dd class="max-w-xs text-sm text-haze">{{ s.cardBody }}</dd>
                </div>
                <div class="rule-t flex flex-wrap items-baseline gap-x-6 gap-y-1 pt-5">
                  <dt class="machine w-28">Covers</dt>
                  <dd class="flex flex-wrap gap-2">
                    @for (b of s.cardBullets; track b) {
                      <span class="machine-lg border border-iron px-2.5 py-1.5 text-smoke">{{ b }}</span>
                    }
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <!-- ============================= BAND ============================ -->
        @if (band(s)) {
          <figure class="rule-b bg-void">
            <div class="shell py-[clamp(2.5rem,6vh,4.5rem)]">
              <div class="frame w-full" [style.aspect-ratio]="bandRatio">
                <img
                  [src]="band(s)!.src"
                  [alt]="band(s)!.alt"
                  width="1440"
                  height="810"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption class="machine mt-3 flex flex-wrap justify-between gap-3">
                <span>{{ band(s)!.credit }}</span>
                <span class="text-smoke">{{ s.instrument }}&nbsp;&#47;&nbsp;{{ s.index }}</span>
              </figcaption>
            </div>
          </figure>
        }

        <!-- =========================== OFFERINGS ========================= -->
        <section class="rule-b bg-void py-[clamp(4.5rem,12vh,9rem)]">
          <div class="shell grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <div>
              <p class="machine">What you get</p>
              <h2 class="display mt-7 text-[clamp(1.875rem,4.6vw,3.5rem)] text-bone" data-split>
                {{ s.offeringsTitleA }} <em class="display-em">{{ s.offeringsTitleB }}</em>
              </h2>
              <p class="mt-7 max-w-md text-[0.9375rem] leading-relaxed text-haze">
                {{ s.offeringsBody }}
              </p>
            </div>

            <ul class="rule-t" data-rise-group>
              @for (d of s.deliverables; track d; let i = $index) {
                <li class="rule-b flex items-baseline gap-6 py-5" data-rise>
                  <span class="machine w-7 shrink-0 tabular-nums">{{ pad(i + 1) }}</span>
                  <span class="text-[0.9375rem] text-bone">{{ d }}</span>
                </li>
              }
            </ul>
          </div>
        </section>

        <!-- ============================ PLAYBOOK ========================= -->
        <section class="rule-b bg-pitch py-[clamp(4.5rem,12vh,9rem)]">
          <div class="shell">
            <p class="machine">{{ s.playbookLabel }}</p>
            <h2 class="display mt-7 max-w-3xl text-[clamp(1.875rem,4.6vw,3.5rem)] text-bone" data-split>
              {{ s.playbookTitleA }}<em class="display-em">{{ s.playbookTitleEm }}</em>
              {{ s.playbookTitleB }}
            </h2>
            <p class="mt-7 max-w-xl text-[0.9375rem] leading-relaxed text-haze">{{ s.playbookBody }}</p>

            <ol class="mt-14 grid gap-10 md:grid-cols-3" data-rise-group>
              @for (st of s.steps; track st.tag) {
                <li class="rule-t pt-7" data-rise>
                  <p class="machine text-signal">{{ st.tag }}</p>
                  <h3 class="display mt-6 text-[clamp(1.375rem,2.4vw,1.875rem)] text-bone">
                    {{ st.title }}
                  </h3>
                  <p class="mt-5 text-sm leading-relaxed text-haze">{{ st.body }}</p>
                </li>
              }
            </ol>
          </div>
        </section>

        <!-- ======================== AUDIENCE + GOALS ===================== -->
        <section class="rule-b bg-void py-[clamp(4.5rem,12vh,9rem)]">
          <div class="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <p class="machine">Fit</p>
              <h2 class="display mt-7 text-[clamp(1.875rem,4.6vw,3.25rem)] text-bone" data-split>
                {{ s.audienceTitle }}
              </h2>
              <p class="mt-7 max-w-md text-[1.0625rem] leading-relaxed text-haze">
                {{ s.audienceBody }}
              </p>
            </div>

            <div data-rise-group>
              <p class="machine mb-7" data-rise>What good looks like</p>
              <ul class="flex flex-col">
                @for (g of s.goals; track g) {
                  <li class="rule-t flex items-baseline gap-5 py-5" data-rise>
                    <span class="machine mt-0.5 shrink-0 text-signal" aria-hidden="true">&#8594;</span>
                    <span class="text-[0.9375rem] text-bone">{{ g }}</span>
                  </li>
                }
              </ul>

              <!-- Metrics. Nothing is rendered for a pending entry. -->
              @if (metrics(s).length > 0) {
                <dl class="rule-t mt-10 grid gap-8 pt-8 sm:grid-cols-2">
                  @for (m of metrics(s); track m.label) {
                    <div>
                      <dd class="display text-[clamp(2.5rem,5vw,3.5rem)] leading-none text-bone">
                        {{ m.value }}
                      </dd>
                      <dt class="mt-3 text-sm leading-relaxed text-haze">{{ m.label }}</dt>
                    </div>
                  }
                </dl>
              } @else {
                <p class="machine-lg rule-t mt-10 max-w-md pt-8 leading-relaxed text-smoke">
                  No published figure for this pillar yet. The engagements behind it are covered by
                  confidentiality, and we would rather print nothing than print a number you cannot
                  source.
                </p>
                <!--
                  PLACEHOLDER: a real metric for this pillar.
                  Fill the matching 'metrics' entry in src/app/data/services.ts and
                  remove its 'pending: true'. Required before it ships: the figure,
                  the baseline it improved on, the dated engagement, and written
                  client permission. Nothing renders while 'pending' is true.
                -->
              }
            </div>
          </div>
        </section>

        <!-- ============================== FAQS =========================== -->
        <section class="rule-b bg-void py-[clamp(4.5rem,12vh,9rem)]">
          <div class="shell">
            <p class="machine">Asked about this pillar</p>
            <ul class="mt-9 rule-t" data-rise-group>
              @for (f of s.faqs; track f.q; let i = $index) {
                <li class="rule-b" data-rise>
                  <h3>
                    <button
                      type="button"
                      class="flex w-full items-start justify-between gap-6 py-6 text-left"
                      [attr.aria-expanded]="open() === i"
                      [attr.aria-controls]="'s-faq-' + i"
                      [id]="'s-faq-btn-' + i"
                      (click)="open.set(open() === i ? -1 : i)"
                    >
                      <span class="max-w-2xl text-[1.0625rem] text-bone">{{ f.q }}</span>
                      <span
                        class="machine mt-1 shrink-0"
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
                    [id]="'s-faq-' + i"
                    role="region"
                    [attr.aria-labelledby]="'s-faq-btn-' + i"
                  >
                    <div class="acc-clip">
                      <p class="max-w-2xl pb-7 text-sm leading-relaxed text-haze">{{ f.a }}</p>
                    </div>
                  </div>
                </li>
              }
            </ul>
          </div>
        </section>

        <!-- =============================== CTA =========================== -->
        <section class="rule-b bg-pitch py-[clamp(5rem,14vh,10rem)]">
          <div class="shell">
            <h2 class="display max-w-4xl text-[clamp(2.25rem,6vw,5rem)] text-bone" data-split>
              {{ s.ctaTitleA }} <em class="display-em">{{ s.ctaTitleB }}</em>
            </h2>
            <p class="mt-8 max-w-xl text-[1.0625rem] leading-relaxed text-haze">{{ s.ctaBody }}</p>

            <div class="mt-11 flex flex-wrap gap-3">
              <a class="btn btn-signal" [href]="enquiry(s)" data-magnet data-cursor="Write">
                <span class="magnet-inner">{{ s.heroCta }}</span>
              </a>
              <a class="btn" routerLink="/" (click)="toContact()" data-magnet data-cursor="Open">
                <span class="magnet-inner">Full contact details</span>
              </a>
            </div>

            <p class="machine-lg mt-9 max-w-xl leading-relaxed text-smoke">
              The button opens a pre-filled message in your own email client, addressed to
              {{ email }}. This site has no backend, so nothing is sent or stored here.
            </p>
            <p class="machine mt-8 text-haze">{{ s.footnote }}</p>
          </div>
        </section>

        <!-- ========================== PREV / NEXT ======================== -->
        <nav class="bg-void" aria-label="Other pillars">
          <div class="shell grid gap-px py-[clamp(3rem,8vh,5rem)] md:grid-cols-2">
            <a
              class="pillar group flex flex-col gap-3 px-1 py-8 md:px-6"
              [routerLink]="['/services', prev(s).slug]"
              data-cursor="Back"
            >
              <span class="machine">{{ prev(s).index }} &#8212; {{ prev(s).cardLink }}</span>
              <span class="display text-[clamp(1.5rem,3.4vw,2.25rem)] text-bone">{{
                prev(s).cardTitle
              }}</span>
              <span class="pillar-mark max-w-[7rem]"></span>
            </a>
            <a
              class="pillar group flex flex-col gap-3 px-1 py-8 md:items-end md:px-6"
              [routerLink]="['/services', next(s).slug]"
              data-cursor="Next"
            >
              <span class="machine">{{ next(s).index }} &#8212; {{ next(s).cardLink }}</span>
              <span class="display text-[clamp(1.5rem,3.4vw,2.25rem)] text-bone">{{
                next(s).cardTitle
              }}</span>
              <span class="pillar-mark max-w-[7rem]"></span>
            </a>
          </div>
        </nav>
      }
    </div>
  `,
})
export class ServiceComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly total = SERVICES.length;
  readonly email = EMAIL;
  readonly phone = PHONE;
  readonly phoneHref = PHONE_HREF;
  readonly bandRatio = `${BAND.w} / ${BAND.h}`;

  svc = signal<Service | undefined>(undefined);
  open = signal(-1);

  @ViewChild('root') root?: ElementRef<HTMLElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly scroller = inject(SmoothScrollService);
  private readonly gate = inject(GateService);
  private readonly titleSvc = inject(Title);
  private readonly metaSvc = inject(Meta);
  private sub?: Subscription;
  private dir?: Director;
  private settle = 0;
  private wiredOnce = false;
  private gone = false;

  /** Single-item list so @for can key the subtree on the slug. */
  one(): Service[] {
    const s = this.svc();
    return s ? [s] : [];
  }

  pad(n: number): string {
    return n < 10 ? `0${n}` : String(n);
  }

  metrics(s: Service): Metric[] {
    return s.metrics.filter((m) => !m.pending && m.value.trim() !== '');
  }

  band(s: Service): { src: string; alt: string; credit: string } | null {
    const img = getStation(s.slug)?.image;
    if (!img) return null;
    return { src: crop(img.src, BAND), alt: img.alt, credit: img.credit };
  }

  prev(s: Service): Service {
    const i = SERVICES.findIndex((x) => x.slug === s.slug);
    return SERVICES[(i - 1 + SERVICES.length) % SERVICES.length];
  }

  next(s: Service): Service {
    const i = SERVICES.findIndex((x) => x.slug === s.slug);
    return SERVICES[(i + 1) % SERVICES.length];
  }

  enquiry(s: Service): string {
    const subject = `Enquiry: ${s.metaTitle}`;
    const body = [
      `Pillar: ${s.metaTitle}`,
      `Starting point: ${s.startingShape}`,
      '',
      'What we are trying to do:',
      '',
    ].join('\r\n');
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe((m) => {
      const slug = m.get('slug') ?? '';
      const found = getService(slug);
      if (!found) {
        void this.router.navigateByUrl('/not-found', { skipLocationChange: true });
        return;
      }
      this.svc.set(found);
      this.open.set(-1);
      this.titleSvc.setTitle(`${found.metaTitle} - Northwind DS Consulting`);
      this.metaSvc.updateTag({
        name: 'description',
        content: `${found.standfirst} ${TAGLINE}.`,
      });
      this.scroller.scrollTop();
      // On the first pass ngAfterViewInit does the wiring. Later param
      // changes rebuild the subtree via @for, so re-wire once it has.
      if (this.wiredOnce) {
        window.clearTimeout(this.settle);
        this.settle = window.setTimeout(() => this.wire(), 40);
      }
    });
  }

  async ngAfterViewInit(): Promise<void> {
    await this.gate.ready();
    if (this.gone) return;
    this.wire();
  }

  async toContact(): Promise<void> {
    await this.router.navigateByUrl('/');
    window.setTimeout(() => this.scroller.scrollToId('contact'), 140);
  }

  private wire(): void {
    this.wiredOnce = true;
    this.dir?.destroy();
    const dir = new Director();
    this.dir = dir;

    const root = this.root?.nativeElement;
    if (!root) return;

    for (const h of Array.from(root.querySelectorAll<HTMLElement>('[data-split]'))) {
      dir.headline(h);
    }
    for (const group of Array.from(root.querySelectorAll<HTMLElement>('[data-rise-group]'))) {
      dir.rise(group.querySelectorAll<HTMLElement>('[data-rise]'));
    }
  }

  ngOnDestroy(): void {
    this.gone = true;
    window.clearTimeout(this.settle);
    this.sub?.unsubscribe();
    this.dir?.destroy();
    this.dir = undefined;
  }
}
