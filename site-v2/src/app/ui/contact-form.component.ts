import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MagneticDirective } from './magnetic.directive';
import { EMAIL, INDUSTRIES } from '../data/site';
import { STATIONS } from '../data/story';

type Field = 'name' | 'email' | 'company' | 'industry' | 'pillar' | 'message';

/**
 * There is no backend. The form validates properly and then hands the message
 * to the visitor's own mail client, which the note under the button says
 * outright rather than hiding behind a fake success state.
 */
@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule, MagneticDirective],
  template: `
    @if (sent()) {
      <div role="status" class="lantern-glass rounded-2xl p-8">
        <p class="mono text-[10px] text-glow">Draft ready</p>
        <h3 class="mt-4 font-serif text-3xl leading-tight text-cream">Your email app should be open.</h3>
        <p class="measure mt-4 text-[15px] leading-relaxed text-cream/70">
          If nothing opened, your browser may be blocking mail links. Send the same details straight to
          <a [href]="mailto" class="text-cream underline underline-offset-4">{{ email }}</a> and we will reply within
          one working day.
        </p>
        <button
          type="button"
          (click)="again()"
          class="mono mt-7 rounded-full border hairline px-6 py-3 text-[10px] font-semibold text-cream transition hover:border-glow hover:text-glow"
        >
          Write another message
        </button>
      </div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="grid gap-6">
        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label for="cf-name" [class]="labelCls">Your name</label>
            <input
              id="cf-name"
              type="text"
              formControlName="name"
              autocomplete="name"
              [class]="fieldCls"
              [attr.aria-invalid]="show('name')"
              [attr.aria-describedby]="show('name') ? 'cf-name-err' : null"
            />
            @if (show('name')) {
              <p id="cf-name-err" class="mono mt-2 text-[9px] text-blossom">{{ msg('name') }}</p>
            }
          </div>

          <div>
            <label for="cf-email" [class]="labelCls">Email</label>
            <input
              id="cf-email"
              type="email"
              formControlName="email"
              autocomplete="email"
              [class]="fieldCls"
              [attr.aria-invalid]="show('email')"
              [attr.aria-describedby]="show('email') ? 'cf-email-err' : null"
            />
            @if (show('email')) {
              <p id="cf-email-err" class="mono mt-2 text-[9px] text-blossom">{{ msg('email') }}</p>
            }
          </div>
        </div>

        <div>
          <label for="cf-company" [class]="labelCls">
            Company <span class="text-cream/35">(optional)</span>
          </label>
          <input id="cf-company" type="text" formControlName="company" autocomplete="organization" [class]="fieldCls" />
        </div>

        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label for="cf-industry" [class]="labelCls">Industry</label>
            <select
              id="cf-industry"
              formControlName="industry"
              [class]="fieldCls"
              [attr.aria-invalid]="show('industry')"
              [attr.aria-describedby]="show('industry') ? 'cf-industry-err' : null"
            >
              <option value="" class="bg-night text-cream">Select an industry</option>
              @for (i of industries; track i) {
                <option [value]="i" class="bg-night text-cream">{{ i }}</option>
              }
            </select>
            @if (show('industry')) {
              <p id="cf-industry-err" class="mono mt-2 text-[9px] text-blossom">{{ msg('industry') }}</p>
            }
          </div>

          <div>
            <label for="cf-pillar" [class]="labelCls">Stage you are at</label>
            <select
              id="cf-pillar"
              formControlName="pillar"
              [class]="fieldCls"
              [attr.aria-invalid]="show('pillar')"
              [attr.aria-describedby]="show('pillar') ? 'cf-pillar-err' : null"
            >
              <option value="" class="bg-night text-cream">Select a pillar</option>
              @for (st of stations; track st.slug) {
                <option [value]="st.pillar" class="bg-night text-cream">{{ st.n }} &middot; {{ st.pillar }}</option>
              }
              <option value="Not sure yet" class="bg-night text-cream">Not sure yet</option>
            </select>
            @if (show('pillar')) {
              <p id="cf-pillar-err" class="mono mt-2 text-[9px] text-blossom">{{ msg('pillar') }}</p>
            }
          </div>
        </div>

        <div>
          <label for="cf-message" [class]="labelCls">What do you need?</label>
          <textarea
            id="cf-message"
            rows="4"
            formControlName="message"
            [class]="fieldCls + ' resize-y'"
            [attr.aria-invalid]="show('message')"
            [attr.aria-describedby]="show('message') ? 'cf-message-err' : null"
          ></textarea>
          @if (show('message')) {
            <p id="cf-message-err" class="mono mt-2 text-[9px] text-blossom">{{ msg('message') }}</p>
          }
        </div>

        <div>
          <span appMagnetic class="inline-block">
            <button
              type="submit"
              class="mono group inline-flex items-center gap-3 rounded-full bg-glow px-8 py-4 text-[11px] font-semibold text-night transition hover:bg-cream"
            >
              Send the brief
              <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">&rarr;</span>
            </button>
          </span>
          <p class="mono mt-4 text-[9px] leading-relaxed text-cream/45">
            This site has no server. Sending opens your own email app with the details prefilled to {{ email }}, so
            nothing is stored here.
          </p>
          @if (invalidAfterTry()) {
            <p role="alert" class="mono mt-3 text-[9px] text-blossom">
              Some fields still need attention. Check the notes above.
            </p>
          }
        </div>
      </form>
    }
  `,
})
export class ContactFormComponent {
  protected industries = INDUSTRIES;
  protected stations = STATIONS;
  protected email = EMAIL;
  protected mailto = `mailto:${EMAIL}`;

  protected sent = signal(false);
  private tried = signal(false);

  protected form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    company: new FormControl('', { nonNullable: true }),
    industry: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    pillar: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    message: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(12)] }),
  });

  protected labelCls = 'mono mb-2 block text-[10px] text-cream/55';
  protected fieldCls =
    'w-full rounded-lg border border-cream/20 bg-cream/[0.06] px-4 py-3.5 font-sans text-base text-cream outline-none transition placeholder:text-cream/40 focus:border-glow focus:bg-cream/[0.1]';

  private required: Record<Field, string> = {
    name: 'Please tell us your name.',
    email: 'We need an address to reply to.',
    company: '',
    industry: 'Pick the closest industry.',
    pillar: 'Pick the stage you are at.',
    message: 'Tell us briefly what you need.',
  };

  protected show(f: Field) {
    const c = this.form.controls[f];
    return c.invalid && (c.touched || this.tried());
  }

  protected msg(f: Field) {
    const c = this.form.controls[f];
    if (c.hasError('required')) return this.required[f];
    if (c.hasError('email')) return 'That does not look like an email address.';
    if (c.hasError('minlength')) return f === 'message' ? 'A sentence or two is plenty.' : 'That looks too short.';
    return '';
  }

  protected invalidAfterTry = () => this.tried() && this.form.invalid;

  protected submit() {
    this.tried.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const subject = `${v.pillar} enquiry from ${v.name}${v.company ? ' (' + v.company + ')' : ''}`;
    const body = [
      `Name: ${v.name}`,
      `Email: ${v.email}`,
      `Company: ${v.company || 'n/a'}`,
      `Industry: ${v.industry}`,
      `Stage of interest: ${v.pillar}`,
      '',
      v.message,
    ].join('\r\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    this.sent.set(true);
  }

  protected again() {
    this.form.reset();
    this.tried.set(false);
    this.sent.set(false);
  }
}
