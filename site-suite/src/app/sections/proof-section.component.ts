import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CountUpDirective } from '../core/count-up.directive';
import { RevealDirective } from '../core/reveal.directive';
import { GENAI_PLAYLIST, LINKEDIN, STATS } from '../data/site';

/**
 * The honest proof section.
 *
 * There is no client logo wall, no testimonial and no case study on this site,
 * because there is nothing publishable yet: the work sits in finance and
 * healthcare, where the confidentiality terms come before the marketing. What
 * replaces it is the set of things a stranger can actually go and check.
 *
 * PLACEHOLDER FOR REAL PROOF
 * --------------------------
 * When a client gives written permission to be named, add it below as a card:
 * the client, the work, the figure they agreed to publish, and the date of the
 * permission. Until then nothing goes here. Do not fill this space with
 * stock logos, invented percentages or anonymous quotes.
 */
@Component({
  selector: 'app-proof-section',
  standalone: true,
  imports: [RouterLink, RevealDirective, CountUpDirective],
  template: `
    <section id="proof" class="shell py-16 md:py-26">
      <div class="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-5" appReveal>
          <p class="eyebrow">Proof, and the lack of it</p>
          <h2 class="mt-5 text-[clamp(1.95rem,4.6vw,3.1rem)]">
            No logo wall.
            <span class="serifline text-ember-300">Here is why, and what to check instead.</span>
          </h2>
          <p class="lede mt-6">
            We have no published case studies, client logos or performance figures on this site. Most of the work is
            in finance and healthcare, where the confidentiality terms are signed before the engagement starts and do
            not make an exception for a marketing page.
          </p>
          <p class="lede mt-4">
            Rather than decorate the gap with stock badges and anonymous quotes, here are four things you can verify
            yourself in the next ten minutes.
          </p>
        </div>

        <div class="lg:col-span-7">
          <ul class="grid gap-4 sm:grid-cols-2">
            <li class="card-dark flex flex-col gap-3 p-6" appReveal>
              <p class="mono text-[10px] text-ember">Checkable 01</p>
              <h3 class="text-lg">The teaching is public</h3>
              <p class="lede text-[0.9375rem]">
                Our GenAI training curriculum is on YouTube in full. Watch a session and judge the style before you
                book anything.
              </p>
              <a class="linky mt-auto self-start" [href]="playlist" target="_blank" rel="noopener noreferrer">
                Open the playlist
                <span class="linky-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </li>

            <li class="card-dark flex flex-col gap-3 p-6" appReveal="70">
              <p class="mono text-[10px] text-ember">Checkable 02</p>
              <h3 class="text-lg">The people are named</h3>
              <p class="lede text-[0.9375rem]">
                Two consultants, both named on this site, with careers you can read on LinkedIn. You will not be
                handed to someone you never met.
              </p>
              <a class="linky mt-auto self-start" [href]="linkedin" target="_blank" rel="noopener noreferrer">
                See the profile
                <span class="linky-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </li>

            <li class="card-dark flex flex-col gap-3 p-6" appReveal>
              <p class="mono text-[10px] text-ember">Checkable 03</p>
              <h3 class="text-lg">The audit is free</h3>
              <p class="lede text-[0.9375rem]">
                The AMC health check costs nothing and you keep the report whether or not you take the contract. That
                is a cheap way to test whether we know what we are looking at.
              </p>
              <a class="linky mt-auto self-start" [routerLink]="['/services', 'amc-digital-products']">
                How the health check works
                <span class="linky-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </li>

            <li class="card-dark flex flex-col gap-3 p-6" appReveal="70">
              <p class="mono text-[10px] text-ember">Checkable 04</p>
              <h3 class="text-lg">The plan is yours to keep</h3>
              <p class="lede text-[0.9375rem]">
                The first paid step produces a written plan, timeline and cost analysis. You can stop there and take
                the plan elsewhere if you want to.
              </p>
              <a class="linky mt-auto self-start" routerLink="/" fragment="approach">
                See the five steps
                <span class="linky-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </li>
          </ul>

          <div class="card-dark mt-4 p-6" appReveal>
            <p class="mono text-[10px] text-faint">
              The only numbers on this site &mdash; and they describe the team, not client results
            </p>
            <ul class="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
              @for (s of stats; track s.label) {
                <li>
                  <span
                    class="block text-[1.9rem] font-semibold leading-none tracking-[-0.04em] text-cream"
                    [appCountUp]="s.value"
                    [suffix]="s.suffix"
                    >{{ s.value }}{{ s.suffix }}</span
                  >
                  <span class="mono mt-2 block text-[9px] leading-relaxed text-faint">{{ s.label }}</span>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ProofSectionComponent {
  protected readonly stats = STATS;
  protected readonly playlist = GENAI_PLAYLIST;
  protected readonly linkedin = LINKEDIN;
}
