import { Component } from '@angular/core';
import { KickerComponent } from '../ui/kicker.component';
import { RevealDirective } from '../ui/reveal.directive';
import { HeadingLine, SplitHeadingComponent } from '../ui/split-heading.component';
import { ContactFormComponent } from '../ui/contact-form.component';
import { JOURNEY_OUTRO } from '../data/story';
import { ADDRESS, EMAIL, GENAI_PLAYLIST, LINKEDIN, PHONE, PHONE_HREF } from '../data/site';

/**
 * The close of the journey: the outro, the real contact details set as a
 * ruled ledger, and the form. Asymmetric on purpose - the details take five
 * columns on the left and the form six on the right, with a column of air
 * between them.
 */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [KickerComponent, RevealDirective, SplitHeadingComponent, ContactFormComponent],
  template: `
    <section id="contact" aria-labelledby="contact-title" class="relative overflow-hidden border-t-2 border-glow/25">
      <div aria-hidden="true" class="lamp-pool vignette grain absolute inset-0"></div>

      <div class="relative mx-auto max-w-[1560px] px-6 py-20 md:px-12 md:py-28">
        <div appReveal><app-kicker n="09" label="Start where you are" [color]="lantern" /></div>

        <app-split-heading
          class="mt-10 block"
          headingId="contact-title"
          [accent]="lantern"
          cls="display max-w-[22ch] text-[clamp(2.4rem,6vw,5rem)] text-cream"
          [lines]="lines"
        />

        <div class="mt-16 grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <p [appReveal]="0.12" class="measure text-[1.0625rem] leading-[1.75] text-cream/70">
              {{ outro.body }}
            </p>

            <dl [appReveal]="0.2" class="mt-12 border-t hairline">
              <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b hairline py-5">
                <dt class="label text-[9px] text-cream/45">Email</dt>
                <dd class="m-0">
                  <a
                    [href]="mailto"
                    class="font-serif text-[1.2rem] text-cream underline decoration-glow/40 underline-offset-[6px] transition hover:decoration-glow"
                    >{{ email }}</a
                  >
                </dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b hairline py-5">
                <dt class="label text-[9px] text-cream/45">Phone</dt>
                <dd class="m-0">
                  <a
                    [href]="phoneHref"
                    class="font-serif text-[1.2rem] text-cream underline decoration-glow/40 underline-offset-[6px] transition hover:decoration-glow"
                    >{{ phone }}</a
                  >
                </dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b hairline py-5">
                <dt class="label shrink-0 text-[9px] text-cream/45">Studio</dt>
                <dd class="m-0 text-right text-[15px] leading-relaxed text-cream/75">{{ address }}</dd>
              </div>
              <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b hairline py-5">
                <dt class="label text-[9px] text-cream/45">Elsewhere</dt>
                <dd class="m-0 flex flex-wrap gap-x-7 gap-y-2">
                  <a
                    [href]="linkedin"
                    target="_blank"
                    rel="noopener"
                    class="label text-[9px] text-cream underline underline-offset-[6px]"
                    >LinkedIn <span aria-hidden="true">&nearr;</span></a
                  >
                  <a
                    [href]="playlist"
                    target="_blank"
                    rel="noopener"
                    class="label text-[9px] text-cream underline underline-offset-[6px]"
                    >GenAI playlist <span aria-hidden="true">&nearr;</span></a
                  >
                </dd>
              </div>
            </dl>
          </div>

          <div [appReveal]="0.18" class="lg:col-span-6 lg:col-start-7">
            <h3 class="label text-[10px] text-cream/45">{{ outro.cta }}</h3>
            <div aria-hidden="true" class="rule-heavy mt-4"></div>
            <div class="mt-10"><app-contact-form /></div>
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
  protected lantern = '#f0b860';

  /** The outro line, split at its own full stop so the copy stays in the data. */
  protected lines: HeadingLine[] = (() => {
    const parts = JOURNEY_OUTRO.line.split(/(?<=\.)\s+/);
    const tail = parts.pop() ?? JOURNEY_OUTRO.line;
    if (!parts.length) return [{ text: tail }];
    return [{ text: parts.join(' ') }, { text: tail, em: true }];
  })();
}
