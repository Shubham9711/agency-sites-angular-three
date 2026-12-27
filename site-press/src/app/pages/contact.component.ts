import { ChangeDetectionStrategy, Component, computed, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { SeoService } from "../core/seo.service";
import { PILLARS, mailtoUrl } from "../core/press";
import {
  ADDRESS,
  EMAIL,
  GENAI_PLAYLIST,
  INDUSTRIES,
  LINKEDIN,
  PHONE,
  PHONE_HREF,
  REGIONS,
} from "../data/site";

/**
 * Contact. There is no backend and no form endpoint, so the form validates in
 * the browser and then hands the reader a prefilled email. The note under the
 * button says exactly that, before the button is pressed.
 */
@Component({
  selector: "app-contact",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="route-enter">
      <header class="shell pt-10 md:pt-14">
        <hr class="rule-thick" />
        <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-3">
          <p class="kicker kicker-ink m-0">Correspondence</p>
          <p class="kicker m-0">Gurugram, India</p>
          <p class="kicker m-0 hidden md:block">{{ regionsLine }}</p>
        </div>
        <hr class="rule" />

        <div class="mt-8 grid gap-x-10 gap-y-8 lg:mt-12 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <h1 class="font-display text-hed-1 text-balance m-0">Start a conversation.</h1>
          </div>
          <div class="lg:col-span-5">
            <p class="standfirst m-0">
              Tell us which pillar you think you need and what is going wrong. The first call costs
              nothing and usually settles whether there is work here at all.
            </p>
          </div>
        </div>
      </header>

      <div class="shell mt-14 md:mt-20">
        <div class="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <!-- ============== FORM ============== -->
          <section class="lg:col-span-7" aria-labelledby="brief-form-title">
            <hr class="rule-thick" />
            <h2 id="brief-form-title" class="mt-6 font-display text-hed-2 m-0">Send a brief</h2>

            <form class="mt-9" [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <div class="grid gap-x-8 gap-y-7 sm:grid-cols-2">
                <div>
                  <label class="field-label" for="c-name">Your name</label>
                  <input
                    id="c-name"
                    class="field"
                    type="text"
                    autocomplete="name"
                    formControlName="name"
                    [attr.aria-invalid]="invalid('name') ? 'true' : null"
                    [attr.aria-describedby]="invalid('name') ? 'c-name-error' : null"
                  />
                  @if (invalid('name')) {
                    <p class="field-error" id="c-name-error">Please tell us your name.</p>
                  }
                </div>

                <div>
                  <label class="field-label" for="c-email">Email</label>
                  <input
                    id="c-email"
                    class="field"
                    type="email"
                    autocomplete="email"
                    formControlName="email"
                    [attr.aria-invalid]="invalid('email') ? 'true' : null"
                    [attr.aria-describedby]="invalid('email') ? 'c-email-error' : null"
                  />
                  @if (invalid('email')) {
                    <p class="field-error" id="c-email-error">
                      Please enter an email address we can reply to.
                    </p>
                  }
                </div>

                <div>
                  <label class="field-label" for="c-org">Organisation (optional)</label>
                  <input
                    id="c-org"
                    class="field"
                    type="text"
                    autocomplete="organization"
                    formControlName="organisation"
                  />
                </div>

                <div>
                  <label class="field-label" for="c-industry">Industry</label>
                  <select id="c-industry" class="field" formControlName="industry">
                    @for (industry of industries; track industry) {
                      <option [value]="industry">{{ industry }}</option>
                    }
                  </select>
                </div>

                <div class="sm:col-span-2">
                  <label class="field-label" for="c-pillar">Which pillar</label>
                  <select
                    id="c-pillar"
                    class="field"
                    formControlName="pillar"
                  >
                    <option value="">Not sure yet</option>
                    @for (p of pillars; track p.service.slug) {
                      <option [value]="p.service.cardTitle">
                        {{ p.service.index }} &#183; {{ p.service.cardTitle }}
                      </option>
                    }
                  </select>
                </div>

                <div class="sm:col-span-2">
                  <label class="field-label" for="c-message">What is going wrong?</label>
                  <textarea
                    id="c-message"
                    class="field"
                    rows="5"
                    formControlName="message"
                    [attr.aria-invalid]="invalid('message') ? 'true' : null"
                    [attr.aria-describedby]="
                      invalid('message') ? 'c-message-error c-message-hint' : 'c-message-hint'
                    "
                  ></textarea>
                  <p class="kicker mt-2 m-0" id="c-message-hint">
                    Twenty words is plenty. Twenty characters minimum.
                  </p>
                  @if (invalid('message')) {
                    <p class="field-error" id="c-message-error">
                      Please add at least twenty characters so we can reply usefully.
                    </p>
                  }
                </div>
              </div>

              <div class="mt-10">
                <button type="submit" class="btn">Open a prefilled email</button>
                <p class="copy-tight mt-4 measure m-0">
                  This site has no backend and nothing is sent from this page. Pressing the button
                  validates what you typed and then opens your own email application with a message
                  to {{ email }} already written. You can read it, change it and decide whether to
                  send it. Nothing is stored here.
                </p>
              </div>

              <p class="sr-only" role="status" aria-live="polite">{{ statusText() }}</p>

              @if (status() === "invalid") {
                <p class="field-error mt-4" role="alert">
                  Some fields still need attention. They are marked above.
                </p>
              }
              @if (status() === "opened") {
                <div class="mt-6 border border-rule bg-paper-2 p-5">
                  <p class="kicker m-0">Email opened</p>
                  <p class="copy-tight mt-2 m-0">
                    Your email application should now be open with the message prefilled. If nothing
                    happened, your browser may block that: write to
                    <a class="link" [href]="'mailto:' + email">{{ email }}</a> directly, or call
                    <a class="link" [href]="phoneHref">{{ phone }}</a>.
                  </p>
                </div>
              }
            </form>
          </section>

          <!-- ============== DIRECT ============== -->
          <aside class="lg:col-span-5" aria-labelledby="direct-title">
            <hr class="rule-thick" />
            <h2 id="direct-title" class="mt-6 font-display text-hed-2 m-0">Or go direct</h2>

            <dl class="mt-8 m-0">
              <div class="border-t border-rule pt-3">
                <dt class="kicker m-0">Email</dt>
                <dd class="m-0 mt-1.5">
                  <a class="link" [href]="'mailto:' + email">{{ email }}</a>
                </dd>
              </div>
              <div class="mt-6 border-t border-rule pt-3">
                <dt class="kicker m-0">Telephone</dt>
                <dd class="m-0 mt-1.5"><a class="link" [href]="phoneHref">{{ phone }}</a></dd>
              </div>
              <div class="mt-6 border-t border-rule pt-3">
                <dt class="kicker m-0">Office</dt>
                <dd class="m-0 mt-1.5 copy-tight">{{ address }}</dd>
              </div>
              <div class="mt-6 border-t border-rule pt-3">
                <dt class="kicker m-0">LinkedIn</dt>
                <dd class="m-0 mt-1.5">
                  <a class="link" [href]="linkedin" rel="noopener noreferrer" target="_blank"
                    >Northwind Advisory<span class="sr-only"> (opens in a new tab)</span></a
                  >
                </dd>
              </div>
              <div class="mt-6 border-t border-rule pt-3">
                <dt class="kicker m-0">Judge the teaching first</dt>
                <dd class="m-0 mt-1.5">
                  <a class="link" [href]="playlist" rel="noopener noreferrer" target="_blank"
                    >Public GenAI training playlist<span class="sr-only">
                      (opens in a new tab)</span
                    ></a
                  >
                </dd>
              </div>
            </dl>

            <div class="mt-10 border border-rule bg-paper-2 p-6">
              <p class="kicker m-0">Not sure which pillar?</p>
              <p class="copy-tight mt-3 m-0">
                Start from the index and read the two that sound closest. Each article says what the
                work covers, how it runs and what it costs to begin.
              </p>
              <p class="mt-5 m-0">
                <a routerLink="/" fragment="index" class="readon"
                  >Read the index <span aria-hidden="true">&#8594;</span></a
                >
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(SeoService);

  protected readonly pillars = PILLARS;
  protected readonly industries = INDUSTRIES;
  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly address = ADDRESS;
  protected readonly linkedin = LINKEDIN;
  protected readonly playlist = GENAI_PLAYLIST;
  protected readonly regionsLine = REGIONS.join(" / ");

  protected readonly status = signal<"idle" | "invalid" | "opened">("idle");
  protected readonly statusText = computed(() => {
    const s = this.status();
    if (s === "invalid") return "The form has errors. Please check the marked fields.";
    if (s === "opened") return "Your email application has been opened with the message prefilled.";
    return "";
  });

  protected readonly form = this.fb.nonNullable.group({
    name: ["", [Validators.required, Validators.minLength(2)]],
    email: ["", [Validators.required, Validators.email]],
    organisation: [""],
    industry: [INDUSTRIES[0] ?? "Other"],
    pillar: [""],
    message: ["", [Validators.required, Validators.minLength(20)]],
  });

  constructor() {
    this.seo.apply({
      title: "Contact",
      description:
        "Start a conversation with Northwind Advisory in Gurugram. Email, telephone, and a short brief form that opens a prefilled message.",
      path: "/contact",
    });
  }

  protected invalid(control: string): boolean {
    const c = this.form.get(control);
    return !!c && c.invalid && (c.touched || c.dirty || this.status() === "invalid");
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.status.set("invalid");
      this.focusFirstError();
      return;
    }

    const v = this.form.getRawValue();
    const subject = v.pillar
      ? `Enquiry: ${v.pillar}`
      : "Enquiry: not sure which pillar yet";

    const body = [
      `Name: ${v.name}`,
      `Email: ${v.email}`,
      v.organisation ? `Organisation: ${v.organisation}` : "",
      `Industry: ${v.industry}`,
      `Pillar: ${v.pillar || "Not sure yet"}`,
      "",
      "What is going wrong:",
      v.message,
      "",
      "(Sent from the contact page at northwind-advisory.example)",
    ]
      .filter((line) => line !== "")
      .join("\n");

    this.status.set("opened");
    window.location.href = mailtoUrl(EMAIL, subject, body);
  }

  private focusFirstError(): void {
    if (typeof document === "undefined") return;
    const first = document.querySelector<HTMLElement>(".ng-invalid[formControlName]");
    first?.focus();
  }
}
