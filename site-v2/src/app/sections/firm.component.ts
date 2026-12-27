import { Component, signal } from '@angular/core';
import { KickerComponent } from '../ui/kicker.component';
import { RevealDirective } from '../ui/reveal.directive';
import { SplitHeadingComponent } from '../ui/split-heading.component';
import { PlateComponent } from '../ui/plate.component';
import { TiltDirective } from '../ui/tilt.directive';
import { StationImage } from '../data/story';
import { FAQS, LINKEDIN, MISSION, PRINCIPLES, PROCESS, TEAM, VALUES, VISION } from '../data/site';

/**
 * A photograph of a working meeting, so the firm section has people in it
 * rather than only prose. This is the client's own current header image;
 * the URL is verified to return a JPEG and the credit is required by the
 * Pexels licence.
 */
const TEAM_PLATE: StationImage = {
  src: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200',
  alt: 'Colleagues around a wooden table seen from above, laptops, notebooks and a tablet between them, one person gesturing mid-discussion.',
  credit: 'Photo by fauxels on Pexels',
};

/**
 * Who the firm is: mission, principles, the five-step engagement, the two
 * people, and the questions people actually ask. The proof block states
 * plainly that there are no publishable numbers or client names yet.
 */
@Component({
  selector: 'app-firm',
  standalone: true,
  imports: [KickerComponent, PlateComponent, RevealDirective, SplitHeadingComponent, TiltDirective],
  template: `
    <section id="firm" aria-labelledby="firm-title" class="relative border-t hairline bg-night-2/40">
      <div
        aria-hidden="true"
        class="grain absolute inset-0"
        style="background: radial-gradient(60% 45% at 15% 0%, rgba(34,211,238,0.1), transparent 70%)"
      ></div>

      <div class="relative mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-32">
        <div appReveal><app-kicker n="08" label="THE PEOPLE ON THE FLOOR" [color]="water" /></div>

        <app-split-heading
          class="mt-8"
          headingId="firm-title"
          [accent]="glow"
          cls="font-serif text-[clamp(2.2rem,5vw,4rem)] font-normal leading-[1] tracking-[-0.02em] text-cream"
          [lines]="[{ text: 'A small firm,' }, { text: 'deliberately.', em: true }]"
        />

        <!-- Mission -->
        <blockquote [appReveal]="0.15" class="mt-14 border-l-2 border-glow pl-6 md:pl-10">
          <p class="font-serif text-2xl leading-snug text-cream md:text-3xl">{{ mission }}</p>
          <footer class="mono mt-5 text-[9px] text-cream/45">Our mission</footer>
        </blockquote>

        <!-- Principles -->
        <h3 class="mono mt-20 text-[10px] text-cream/45">How we work</h3>
        <ul class="mt-8 grid gap-6 lg:grid-cols-3">
          @for (p of principles; track p.num; let i = $index) {
            <li [appReveal]="0.08 * i" appTilt class="lantern-glass rounded-2xl p-7">
              <p class="figure text-4xl" [style.color]="accentAt(i)">{{ p.num }}</p>
              <h4 class="mt-5 text-xl font-medium tracking-[-0.01em] text-cream">{{ p.title }}</h4>
              <p class="mt-3 text-[15px] leading-relaxed text-cream/70">{{ p.body }}</p>
            </li>
          }
        </ul>

        <!-- Process -->
        <div id="approach" class="mt-24 border-t hairline pt-14">
          <h3 class="mono text-[10px] text-cream/45">The engagement, in five steps</h3>
          <ol class="mt-8 grid gap-px overflow-hidden rounded-2xl border hairline md:grid-cols-5">
            @for (s of process; track s.number; let i = $index) {
              <li [appReveal]="0.06 * i" class="bg-night/60 p-6">
                <p class="mono text-[9px]" [style.color]="accentAt(i)">{{ s.tag }}</p>
                <h4 class="mt-4 font-serif text-2xl leading-tight text-cream">{{ s.name }}</h4>
                <p class="mt-3 text-[13px] leading-relaxed text-cream/75">{{ s.caption }}</p>
                <p class="mt-3 text-[13px] leading-relaxed text-cream/55">{{ s.body }}</p>
                <p class="mono mt-4 text-[8px] leading-relaxed text-cream/35">{{ s.chips }}</p>
              </li>
            }
          </ol>
        </div>

        <!-- Team -->
        <div id="team" class="mt-24 border-t hairline pt-14">
          <h3 class="mono text-[10px] text-cream/45">The two people you will work with</h3>

          <app-plate
            class="relative mt-8 aspect-[3/2] w-full sm:aspect-[16/7]"
            [image]="teamPlate"
            [accent]="glow"
          />

          <ul class="mt-8 grid gap-6 lg:grid-cols-2">
            @for (t of team; track t.name; let i = $index) {
              <li [appReveal]="0.1 * i" class="lantern-glass rounded-2xl p-8">
                <h4 class="font-serif text-3xl leading-tight text-cream">{{ t.name }}</h4>
                <p class="mono mt-3 text-[9px]" [style.color]="accentAt(i)">{{ t.role }}</p>
                <p class="measure mt-5 text-[15px] leading-relaxed text-cream/70">{{ t.body }}</p>
                <ul class="mt-6 flex flex-wrap gap-2">
                  @for (sk of t.skills; track sk) {
                    <li class="rounded-full border hairline px-3 py-1.5 text-[11px] text-cream/65">{{ sk }}</li>
                  }
                </ul>
                @if (t.linkedin) {
                  <p class="mt-6">
                    <a
                      [href]="t.linkedin"
                      target="_blank"
                      rel="noopener"
                      [attr.aria-label]="t.name + ' on LinkedIn (opens in a new tab)'"
                      class="mono inline-flex items-center gap-2 text-[10px] text-cream underline decoration-cream/30 underline-offset-4 transition hover:decoration-cream"
                    >
                      LinkedIn
                      <span aria-hidden="true">&nearr;</span>
                    </a>
                  </p>
                }
              </li>
            }
          </ul>
        </div>

        <!-- Proof: honest about what cannot be published yet -->
        <div id="proof" class="mt-24 border-t hairline pt-14">
          <h3 class="mono text-[10px] text-cream/45">Proof</h3>
          <div class="mt-8 grid gap-10 rounded-2xl border border-dashed border-cream/25 p-8 lg:grid-cols-2 md:p-10">
            <div>
              <p class="font-serif text-2xl leading-snug text-cream">
                We have no published metrics and no client names on this site.
              </p>
              <p class="measure mt-5 text-[15px] leading-relaxed text-cream/70">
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
            <dl class="grid grid-cols-2 gap-6 self-center">
              @for (slot of slots; track $index) {
                <div class="flex flex-col-reverse border-t hairline pt-4">
                  <dt class="mono mt-2 text-[9px] text-cream/40">{{ slot }}</dt>
                  <dd class="figure m-0 text-4xl text-cream/15" aria-hidden="true">&mdash;&mdash;</dd>
                </div>
              }
            </dl>
          </div>
        </div>

        <!-- Vision and values -->
        <div class="mt-24 grid gap-10 border-t hairline pt-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h3 class="mono text-[10px] text-cream/45">Where this is going</h3>
            <p class="measure mt-6 font-serif text-2xl leading-snug text-cream md:text-3xl">{{ vision }}</p>
          </div>
          <div>
            <h3 class="mono text-[10px] text-cream/45">What we hold to</h3>
            <ul class="mt-6 grid gap-3 sm:grid-cols-2">
              @for (v of values; track v; let i = $index) {
                <li class="flex items-baseline gap-4 border-b hairline pb-3 text-[15px] text-cream/80">
                  <span class="mono text-[9px] text-cream/35">{{ pad(i) }}</span>
                  {{ v }}
                </li>
              }
            </ul>
          </div>
        </div>

        <!-- FAQs -->
        <div class="mt-24 border-t hairline pt-14">
          <h3 id="firm-faq" class="mono text-[10px] text-cream/45">Questions people ask</h3>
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
                    <span class="flex items-baseline gap-5">
                      <span class="mono text-[9px] text-cream/35">{{ pad(i) }}</span>
                      <span class="text-lg font-medium tracking-[-0.01em] md:text-xl">{{ f.q }}</span>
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
                  <dd [id]="'ff-panel-' + i" class="m-0 pb-7 md:pl-12">
                    <p class="measure text-[15px] leading-relaxed text-cream/70">{{ f.a }}</p>
                  </dd>
                }
              </div>
            }
          </dl>
          <p class="mono mt-8 text-[9px] text-cream/40">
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
  protected water = '#22d3ee';
  protected glow = '#6c5cff';

  /** Nocturne accents, cycled so numbered lists read as one family. */
  private accents = ['#6c5cff', '#ffb020', '#22d3ee', '#fb7185', '#c084fc'];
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
