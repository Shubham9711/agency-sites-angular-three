import { Component, signal } from '@angular/core';
import { KickerComponent } from '../ui/kicker.component';
import { RevealDirective } from '../ui/reveal.directive';
import { SplitHeadingComponent } from '../ui/split-heading.component';
import { PlateComponent } from '../ui/plate.component';
import { StationImage } from '../data/story';
import { FAQS, LINKEDIN, MISSION, PRINCIPLES, PROCESS, TEAM, VALUES, VISION } from '../data/site';

/**
 * The firm, photographed at the hour this design is set: two people still at
 * the desk after everyone else has gone. The URL is verified to return a JPEG
 * at 1200x675, and the credit is required by the Pexels licence.
 */
const TEAM_PLATE: StationImage = {
  src: 'https://images.pexels.com/photos/36713436/pexels-photo-36713436.jpeg?auto=compress&cs=tinysrgb&w=1200',
  alt: 'Two colleagues in a dark office late in the evening, one seated at a screen and one leaning on the desk with a clipboard, lit by the screen and a lamp.',
  credit: 'Photo by Vitaly Gariev on Pexels',
  w: 1200,
  h: 675,
};

/**
 * Who the firm is: mission, principles, the five-step engagement, the two
 * people, and the questions people actually ask. The proof block states
 * plainly that there are no publishable numbers or client names yet.
 *
 * Set as ruled editorial columns rather than as a grid of cards: the
 * principles sit in three columns divided by hairlines, and the engagement is
 * a numbered list with the step name in the margin.
 */
@Component({
  selector: 'app-firm',
  standalone: true,
  imports: [KickerComponent, PlateComponent, RevealDirective, SplitHeadingComponent],
  template: `
    <section id="firm" aria-labelledby="firm-title" class="relative border-t-2 border-glow/25 bg-night-2/35">
      <div aria-hidden="true" class="lamp-pool grain absolute inset-0"></div>

      <div class="relative mx-auto max-w-[1560px] px-6 py-20 md:px-12 md:py-28">
        <div class="grid gap-x-12 gap-y-10 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <div appReveal><app-kicker n="08" label="The people on the floor" [color]="water" /></div>

            <app-split-heading
              class="mt-10 block"
              headingId="firm-title"
              [accent]="brass"
              cls="display text-[clamp(2.4rem,5.4vw,4.5rem)] text-cream"
              [lines]="[{ text: 'A small firm,' }, { text: 'deliberately.', em: true }]"
            />
          </div>

          <blockquote [appReveal]="0.12" class="lg:col-span-6 lg:col-start-7 lg:pt-20">
            <p class="font-serif text-[1.7rem] leading-[1.25] text-cream md:text-[2.1rem]">{{ mission }}</p>
            <footer class="label mt-6 text-[9px] text-cream/45">Our mission</footer>
          </blockquote>
        </div>

        <!-- Principles: three ruled columns, not three cards. -->
        <div class="mt-24">
          <h3 class="label text-[10px] text-cream/45">How we work</h3>
          <div aria-hidden="true" class="rule-heavy mt-4"></div>
          <ul class="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-0">
            @for (p of principles; track p.num; let i = $index) {
              <li
                [appReveal]="0.08 * i"
                [class]="i === 0 ? 'lg:pr-10' : 'lg:border-l lg:border-cream/12 lg:px-10'"
              >
                <p class="marginal text-[3.25rem]" [style.color]="accentAt(i)">{{ p.num }}</p>
                <h4 class="mt-6 font-serif text-[1.6rem] leading-tight text-cream">{{ p.title }}</h4>
                <p class="mt-4 text-[15px] leading-[1.7] text-cream/70">{{ p.body }}</p>
              </li>
            }
          </ul>
        </div>

        <!-- Process: a numbered list with the step name set in the margin. -->
        <div id="approach" class="mt-24 border-t hairline pt-14">
          <h3 class="label text-[10px] text-cream/45">The engagement, in five steps</h3>
          <ol class="mt-10">
            @for (s of process; track s.number; let i = $index) {
              <li [appReveal]="0.05 * i" class="grid gap-x-10 gap-y-3 border-b hairline py-8 lg:grid-cols-12">
                <div class="flex items-baseline gap-5 lg:col-span-4">
                  <span aria-hidden="true" class="marginal text-[2.75rem]" [style.color]="accentAt(i)">{{
                    s.number
                  }}</span>
                  <span>
                    <span class="block font-serif text-[1.9rem] leading-none text-cream">{{ s.name }}</span>
                    <span class="label mt-2 block text-[8px] text-cream/40">{{ s.chips }}</span>
                  </span>
                </div>
                <p class="font-serif text-[1.25rem] italic leading-snug text-cream/85 lg:col-span-3">
                  {{ s.caption }}
                </p>
                <p class="text-[15px] leading-[1.7] text-cream/65 lg:col-span-5">{{ s.body }}</p>
              </li>
            }
          </ol>
        </div>
      </div>

      <!-- Team: the photograph runs the full width of the page. -->
      <div id="team" class="relative">
        <app-plate class="block w-full" [image]="teamPlate" [accent]="brass" />
      </div>

      <div class="relative mx-auto max-w-[1560px] px-6 py-20 md:px-12 md:py-28">
        <h3 class="label text-[10px] text-cream/45">The two people you will work with</h3>
        <div aria-hidden="true" class="rule-heavy mt-4"></div>

        <ul class="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-0">
          @for (t of team; track t.name; let i = $index) {
            <li
              [appReveal]="0.1 * i"
              [class]="i === 0 ? 'lg:pr-12' : 'lg:border-l lg:border-cream/12 lg:px-12'"
            >
              <h4 class="font-serif text-[2.4rem] leading-none text-cream">{{ t.name }}</h4>
              <p class="label mt-4 text-[9px]" [style.color]="accentAt(i)">{{ t.role }}</p>
              <p class="measure mt-6 text-[15px] leading-[1.7] text-cream/70">{{ t.body }}</p>
              <ul class="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                @for (sk of t.skills; track sk) {
                  <li class="label border-b hairline pb-1 text-[8px] text-cream/60">{{ sk }}</li>
                }
              </ul>
              @if (t.linkedin) {
                <p class="mt-7">
                  <a
                    [href]="t.linkedin"
                    target="_blank"
                    rel="noopener"
                    [attr.aria-label]="t.name + ' on LinkedIn (opens in a new tab)'"
                    class="label inline-flex items-center gap-2 text-[9px] text-cream underline decoration-glow/50 underline-offset-[6px] transition hover:decoration-glow"
                  >
                    LinkedIn
                    <span aria-hidden="true">&nearr;</span>
                  </a>
                </p>
              }
            </li>
          }
        </ul>

        <!-- Proof: honest about what cannot be published yet -->
        <div id="proof" class="mt-24 border-t hairline pt-14">
          <h3 class="label text-[10px] text-cream/45">Proof</h3>
          <div class="mt-8 grid gap-12 border border-dashed border-cream/20 p-8 md:p-12 lg:grid-cols-2">
            <div>
              <p class="font-serif text-[1.7rem] leading-[1.25] text-cream">
                We have no published metrics and no client names on this site.
              </p>
              <p class="measure mt-6 text-[15px] leading-[1.7] text-cream/70">
                Every engagement so far has been delivered under confidentiality, and we will not publish a figure or a
                logo until a client has approved it in writing. On a call we will walk through comparable work in
                detail, including the parts that did not go to plan.
              </p>
            </div>

            <!-- PROOF PLACEHOLDER ---------------------------------------------
                 Client-approved figures and named references belong here:
                 uplift, hours returned, cost per qualified lead, days to close.
                 Leave this block exactly as it is until a real, signed-off
                 number arrives. Never fill it with illustrative or rounded
                 values, and never add a testimonial that was not given.
            -->
            <dl class="grid grid-cols-2 gap-8 self-center">
              @for (slot of slots; track $index) {
                <div class="flex flex-col-reverse border-t hairline pt-4">
                  <dt class="label mt-3 text-[8px] leading-relaxed text-cream/40">{{ slot }}</dt>
                  <dd class="figure m-0 text-4xl text-cream/15" aria-hidden="true">&mdash;&mdash;</dd>
                </div>
              }
            </dl>
          </div>
        </div>

        <!-- Vision and values -->
        <div class="mt-24 grid gap-12 border-t hairline pt-14 lg:grid-cols-12">
          <div class="lg:col-span-6">
            <h3 class="label text-[10px] text-cream/45">Where this is going</h3>
            <p class="measure mt-7 font-serif text-[1.7rem] leading-[1.25] text-cream md:text-[2rem]">{{ vision }}</p>
          </div>
          <div class="lg:col-span-5 lg:col-start-8">
            <h3 class="label text-[10px] text-cream/45">What we hold to</h3>
            <ul class="mt-7">
              @for (v of values; track v; let i = $index) {
                <li class="flex items-baseline gap-5 border-b hairline py-3.5 text-[1.05rem] text-cream/80">
                  <span class="label text-[8px] text-cream/35">{{ pad(i) }}</span>
                  {{ v }}
                </li>
              }
            </ul>
          </div>
        </div>

        <!-- FAQs -->
        <div class="mt-24 border-t hairline pt-14">
          <h3 id="firm-faq" class="label text-[10px] text-cream/45">Questions people ask</h3>
          <dl class="mt-8 border-t hairline">
            @for (f of faqs; track f.q; let i = $index) {
              <div class="border-b hairline">
                <dt>
                  <button
                    type="button"
                    [id]="'ff-btn-' + i"
                    [attr.aria-expanded]="openFaq() === i"
                    [attr.aria-controls]="'ff-panel-' + i"
                    (click)="toggleFaq(i)"
                    class="flex w-full items-start justify-between gap-6 py-6 text-left text-cream transition-colors hover:text-glow"
                  >
                    <span class="flex items-baseline gap-6">
                      <span class="label text-[8px] text-cream/35">{{ pad(i) }}</span>
                      <span class="font-serif text-[1.35rem] leading-tight md:text-[1.6rem]">{{ f.q }}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      class="mt-1 shrink-0 text-2xl leading-none text-glow transition-transform duration-300"
                      [style.transform]="openFaq() === i ? 'rotate(45deg)' : null"
                      >+</span
                    >
                  </button>
                </dt>
                @if (openFaq() === i) {
                  <dd [id]="'ff-panel-' + i" class="m-0 pb-7 md:pl-14">
                    <p class="measure text-[15px] leading-[1.7] text-cream/70">{{ f.a }}</p>
                  </dd>
                }
              </div>
            }
          </dl>
          <p class="label mt-8 text-[8px] text-cream/40">
            Anything not answered here is worth a short call &middot;
            <a [href]="linkedin" target="_blank" rel="noopener" class="text-cream/70 underline underline-offset-4"
              >LinkedIn</a
            >
          </p>
        </div>
      </div>
    </section>
  `,
})
export class FirmComponent {
  protected mission = MISSION;
  protected vision = VISION;
  protected values = VALUES;
  protected principles = PRINCIPLES;
  protected process = PROCESS;
  /** Only one of the two has a public profile, so normalise the optional field. */
  protected team = TEAM.map((t) => ({
    name: t.name,
    role: t.role,
    body: t.body,
    skills: t.skills,
    linkedin: 'linkedin' in t ? t.linkedin : null,
  }));
  protected faqs = FAQS;
  protected teamPlate = TEAM_PLATE;
  protected linkedin = LINKEDIN;
  protected water = '#3fae9a';
  protected brass = '#c8a469';

  /** After Hours accents, cycled so numbered lists read as one family. */
  private accents = ['#c8a469', '#f0b860', '#3fae9a', '#d98c55', '#d9735f'];
  protected accentAt = (i: number) => this.accents[i % this.accents.length];

  /** Labels for the empty proof slots, so the gap reads as deliberate. */
  protected slots = [
    'Awaiting client sign-off',
    'Awaiting client sign-off',
    'Awaiting client sign-off',
    'Awaiting client sign-off',
  ];

  protected openFaq = signal(0);
  protected toggleFaq = (i: number) => this.openFaq.set(this.openFaq() === i ? -1 : i);
  protected pad = (i: number) => String(i + 1).padStart(2, '0');
}
