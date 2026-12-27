import { Component, computed, signal } from '@angular/core';
import { SERVICES } from '../data/services';
import { EMAIL, INDUSTRIES } from '../data/site';

/**
 * There is no backend. The form validates in the browser and then opens a
 * prefilled message in the visitor's own mail client. The note under the
 * button says exactly that, before anyone presses it.
 */
@Component({
  selector: 'app-contact-form',
  standalone: true,
  template: `
    <form class="flex flex-col gap-4" (submit)="submit($event)" novalidate>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="field">
          <label class="field-label" for="cf-name">Your name</label>
          <input
            id="cf-name"
            class="input"
            [class.input-bad]="showError('name')"
            type="text"
            autocomplete="name"
            [attr.aria-invalid]="showError('name')"
            [attr.aria-describedby]="showError('name') ? 'cf-name-err' : null"
            [value]="name()"
            (input)="set('name', $event)"
            (blur)="touch('name')"
          />
          @if (showError('name')) {
            <p class="err" id="cf-name-err">Please tell us who you are.</p>
          }
        </div>

        <div class="field">
          <label class="field-label" for="cf-email">Work email</label>
          <input
            id="cf-email"
            class="input"
            [class.input-bad]="showError('email')"
            type="email"
            autocomplete="email"
            [attr.aria-invalid]="showError('email')"
            [attr.aria-describedby]="showError('email') ? 'cf-email-err' : null"
            [value]="email()"
            (input)="set('email', $event)"
            (blur)="touch('email')"
          />
          @if (showError('email')) {
            <p class="err" id="cf-email-err">That does not look like an email address.</p>
          }
        </div>

        <div class="field">
          <label class="field-label" for="cf-industry">Industry</label>
          <select id="cf-industry" class="input" [value]="industry()" (change)="set('industry', $event)">
            @for (i of industries; track i) {
              <option [value]="i">{{ i }}</option>
            }
          </select>
        </div>

        <div class="field">
          <label class="field-label" for="cf-pillar">What you need</label>
          <select id="cf-pillar" class="input" [value]="pillar()" (change)="set('pillar', $event)">
            <option value="Not sure yet">Not sure yet</option>
            @for (s of services; track s.slug) {
              <option [value]="s.cardTitle">{{ s.cardTitle }}</option>
            }
          </select>
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="cf-message">What are you trying to do?</label>
        <textarea
          id="cf-message"
          class="input min-h-[120px] resize-y"
          [class.input-bad]="showError('message')"
          [attr.aria-invalid]="showError('message')"
          [attr.aria-describedby]="showError('message') ? 'cf-message-err' : null"
          [value]="message()"
          (input)="set('message', $event)"
          (blur)="touch('message')"
        ></textarea>
        @if (showError('message')) {
          <p class="err" id="cf-message-err">A sentence or two is plenty.</p>
        }
      </div>

      <div class="flex flex-col gap-3">
        <button type="submit" class="btn btn-primary self-start">
          Open a prefilled email
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h13M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
        <p class="quiet max-w-prose">
          This site has no server and stores nothing. Pressing the button opens your own email app with a message to
          <span class="text-mute">{{ to }}</span> already written. Send it and it reaches us; close it and nothing
          happens.
        </p>
        <p class="err" role="status" aria-live="polite">{{ status() }}</p>
      </div>
    </form>
  `,
})
export class ContactFormComponent {
  protected readonly industries = INDUSTRIES;
  protected readonly services = SERVICES;
  protected readonly to = EMAIL;

  protected name = signal('');
  protected email = signal('');
  protected message = signal('');
  protected industry = signal(INDUSTRIES[0]);
  protected pillar = signal('Not sure yet');
  protected status = signal('');

  private touched = signal<Record<string, boolean>>({});
  private tried = signal(false);

  private errors = computed(() => ({
    name: this.name().trim().length < 2,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.email().trim()),
    message: this.message().trim().length < 8,
  }));

  protected set(field: 'name' | 'email' | 'message' | 'industry' | 'pillar', event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
    if (field === 'name') this.name.set(value);
    else if (field === 'email') this.email.set(value);
    else if (field === 'message') this.message.set(value);
    else if (field === 'industry') this.industry.set(value);
    else this.pillar.set(value);
    this.status.set('');
  }

  protected touch(field: string): void {
    this.touched.update((t) => ({ ...t, [field]: true }));
  }

  protected showError(field: 'name' | 'email' | 'message'): boolean {
    return this.errors()[field] && (this.tried() || this.touched()[field] === true);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.tried.set(true);
    const e = this.errors();
    if (e.name || e.email || e.message) {
      this.status.set('Please fix the highlighted fields and try again.');
      return;
    }
    this.status.set('');
    const subject = `Enquiry: ${this.pillar()} (${this.industry()})`;
    const body = [
      `Name: ${this.name().trim()}`,
      `Email: ${this.email().trim()}`,
      `Industry: ${this.industry()}`,
      `Interest: ${this.pillar()}`,
      '',
      this.message().trim(),
    ].join('\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
