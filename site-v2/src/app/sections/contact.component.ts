import { Component } from '@angular/core';
import { KickerComponent } from '../ui/kicker.component';
import { RevealDirective } from '../ui/reveal.directive';
import { HeadingLine, SplitHeadingComponent } from '../ui/split-heading.component';
import { ContactFormComponent } from '../ui/contact-form.component';
import { JOURNEY_OUTRO } from '../data/story';
import { ADDRESS, EMAIL, GENAI_PLAYLIST, LINKEDIN, PHONE, PHONE_HREF } from '../data/site';

/** The close of the journey: the outro, the real contact details, the form. */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [KickerComponent, RevealDirective, SplitHeadingComponent, ContactFormComponent],
  template: `
    <section id="contact" aria-labelledby="contact-title" class="relative overflow-hidden border-t hairline">
      <div
        aria-hidden="true"
        class="vignette grain absolute inset-0"
        style="background: radial-gradient(65% 55% at 20% 100%, rgba(255,176,32,0.18), transparent 70%), radial-gradient(55% 50% at 85% 0%, rgba(108,92,255,0.16), transparent 70%)"
      ></div>

      <div class="relative mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-32">
        <div class="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <div appReveal><app-kicker n="09" label="START WHERE YOU ARE" [color]="lantern" /></div>

            <app-split-heading
              class="mt-8"
              headingId="contact-title"
              [accent]="lantern"
              cls="font-serif text-[clamp(2.2rem,5vw,4rem)] font-normal leading-[1] tracking-[-0.02em] text-cream"
              [lines]="lines"
            />

            <p [appReveal]="0.15" class="measure mt-8 text-lg leading-relaxed text-cream/70">{{ outro.body }}</p>

            <dl [appReveal]="0.25" class="mt-12 grid gap-px overflow-hidden rounded-2xl border hairline">
              <div class="bg-night/50 p-6">
                <dt class="mono text-[9px] text-cream/45">Email</dt>
                <dd class="m-0 mt-2">
                  <a
                    [href]="mailto"
                    class="text-lg text-cream underline decoration-cream/25 underline-offset-4 transition hover:decoration-glow"
                    >{{ email }}</a
                  >
                </dd>
              </div>
              <div class="bg-night/50 p-6">
                <dt class="mono text-[9px] text-cream/45">Phone</dt>
                <dd class="m-0 mt-2">
                  <a
                    [href]="phoneHref"
                    class="text-lg text-cream underline decoration-cream/25 underline-offset-4 transition hover:decoration-glow"
                    >{{ phone }}</a
                  >
                </dd>
              </div>
              <div class="bg-night/50 p-6">
                <dt class="mono text-[9px] text-cream/45">Studio</dt>
                <dd class="m-0 mt-2 text-[15px] leading-relaxed text-cream/75">{{ address }}</dd>
              </div>
              <div class="bg-night/50 p-6">
                <dt class="mono text-[9px] text-cream/45">Elsewhere</dt>
                <dd class="m-0 mt-2 flex flex-wrap gap-x-6 gap-y-2">
                  <a
                    [href]="linkedin"
                    target="_blank"
                    rel="noopener"
                    class="mono text-[10px] text-cream underline underline-offset-4"
                    >LinkedIn <span aria-hidden="true">&nearr;</span></a
                  >
                  <a
                    [href]="playlist"
                    target="_blank"
                    rel="noopener"
                    class="mono text-[10px] text-cream underline underline-offset-4"
                    >GenAI training playlist <span aria-hidden="true">&nearr;</span></a
                  >
                </dd>
              </div>
            </dl>
          </div>

          <div [appReveal]="0.2">
            <h3 class="mono text-[10px] text-cream/45">{{ outro.cta }}</h3>
            <div class="mt-8"><app-contact-form /></div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactComponent {
  protected outro = JOURNEY_OUTRO;
  protected email = EMAIL;
  protected mailto = `mailto:${EMAIL}`;
  protected phone = PHONE;
  protected phoneHref = PHONE_HREF;
  protected address = ADDRESS;
  protected linkedin = LINKEDIN;
  protected playlist = GENAI_PLAYLIST;
  protected lantern = '#ffb020';

  /** The outro line, split at its own full stop so the copy stays in the data. */
  protected lines: HeadingLine[] = (() => {
    const parts = JOURNEY_OUTRO.line.split(/(?<=\.)\s+/);
    const tail = parts.pop() ?? JOURNEY_OUTRO.line;
    if (!parts.length) return [{ text: tail }];
    return [{ text: parts.join(' ') }, { text: tail, em: true }];
  })();
}
