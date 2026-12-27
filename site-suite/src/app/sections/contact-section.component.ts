import { Component } from '@angular/core';
import { RevealDirective } from '../core/reveal.directive';
import { ADDRESS, EMAIL, LINKEDIN, PHONE, PHONE_HREF } from '../data/site';
import { ContactFormComponent } from '../shared/contact-form.component';

@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [RevealDirective, ContactFormComponent],
  template: `
    <section id="contact" class="bg-ink-850 py-16 md:py-26">
      <div class="shell grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-5" appReveal>
          <p class="eyebrow">Start a conversation</p>
          <h2 class="mt-5 text-[clamp(1.95rem,4.6vw,3.1rem)]">
            Tell us what you are trying to do.
            <span class="serifline text-ember-300">We will tell you what it takes.</span>
          </h2>
          <p class="lede mt-6">
            A short call first, then a paid comprehensive consult that produces a written plan, a timeline and a cost
            analysis. You can stop after the plan and take it elsewhere.
          </p>

          <ul class="mt-9 flex flex-col gap-4">
            <li>
              <p class="mono text-[9px] text-faint">Email</p>
              <a class="mt-1 block text-[1.0625rem] font-semibold text-cream hover:text-ember-300" [href]="'mailto:' + email">{{
                email
              }}</a>
            </li>
            <li>
              <p class="mono text-[9px] text-faint">Phone</p>
              <a class="mt-1 block text-[1.0625rem] font-semibold text-cream hover:text-ember-300" [href]="phoneHref">{{
                phone
              }}</a>
            </li>
            <li>
              <p class="mono text-[9px] text-faint">LinkedIn</p>
              <a
                class="mt-1 block text-[1.0625rem] font-semibold text-cream hover:text-ember-300"
                [href]="linkedin"
                target="_blank"
                rel="noopener noreferrer"
                >Northwind Advisory</a
              >
            </li>
            <li>
              <p class="mono text-[9px] text-faint">Studio</p>
              <p class="lede mt-1 text-[0.9375rem]">{{ address }}</p>
            </li>
          </ul>
        </div>

        <div class="lg:col-span-7" appReveal="70">
          <div class="card-dark p-6 md:p-9">
            <app-contact-form />
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactSectionComponent {
  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly linkedin = LINKEDIN;
  protected readonly address = ADDRESS;
}
