import { Component, input } from '@angular/core';
import { PROCESS } from '../data/site';
import { PanelFrameComponent } from './panel-frame.component';

/**
 * The morphing panel for the sticky engagement section: one window that moves
 * through the five steps of the real engagement as the copy beside it changes.
 */
@Component({
  selector: 'app-engagement-panel',
  standalone: true,
  imports: [PanelFrameComponent],
  template: `
    <app-panel-frame [title]="'Engagement workspace'" [tag]="stepName()">
      <div class="flex items-center gap-1.5" aria-hidden="true">
        @for (p of process; track p.number) {
          <span
            class="h-1 flex-1 rounded-full transition-colors duration-300"
            [class.bg-ember]="$index <= step()"
            [class.bg-hair]="$index > step()"
          ></span>
        }
      </div>

      @if (step() === 0) {
        <div class="morph-in flex flex-col gap-2">
          <span class="pnl-h">Consult notes</span>
          <ul class="flex flex-col gap-1">
            @for (q of consult; track q) {
              <li class="prow"><span class="prow-name flex-1">{{ q }}</span><span class="pill pill-flat">Logged</span></li>
            }
          </ul>
          <div class="grid grid-cols-2 gap-2">
            <div class="tile"><span class="tile-num">6</span><span class="tile-cap">Systems mapped</span></div>
            <div class="tile"><span class="tile-num">11</span><span class="tile-cap">Decisions traced</span></div>
          </div>
        </div>
      }

      @if (step() === 1) {
        <div class="morph-in flex flex-col gap-2">
          <span class="pnl-h">Written plan</span>
          <ul class="flex flex-col gap-1">
            @for (m of plan; track m.name) {
              <li class="prow">
                <span class="pnum w-10">{{ m.week }}</span>
                <span class="prow-name flex-1">{{ m.name }}</span>
                <span class="pill pill-flat">{{ m.state }}</span>
              </li>
            }
          </ul>
          <div class="flex items-center justify-between gap-2 rounded-lg border border-hair bg-chalk px-2 py-1.5">
            <span class="pnl-label">Cost analysis</span>
            <span class="pnum">Fixed fee, milestones named</span>
          </div>
        </div>
      }

      @if (step() === 2) {
        <div class="morph-in flex flex-col gap-2">
          <span class="pnl-h">Increment 2 of 4</span>
          <div class="h-5 rounded-md bg-hair-2" aria-hidden="true">
            <div class="h-5 w-1/2 rounded-md bg-seq-5"></div>
          </div>
          <ul class="flex flex-col gap-1">
            @for (b of build; track b.what) {
              <li class="prow">
                <span class="prow-name flex-1">{{ b.what }}</span>
                <span class="pill" [class.pill-ok]="b.done" [class.pill-flat]="!b.done">{{ b.done ? 'Shipped' : 'Building' }}</span>
              </li>
            }
          </ul>
          <span class="pnl-label">Released in working pieces, reviewable before the final milestone</span>
        </div>
      }

      @if (step() === 3) {
        <div class="morph-in flex flex-col gap-2">
          <span class="pnl-h">Handover checklist</span>
          <ul class="flex flex-col gap-1">
            @for (h of enable; track h) {
              <li class="prow">
                <span class="prow-name flex-1">{{ h }}</span>
                <span class="pill pill-ok">
                  <svg width="8" height="8" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 13 L9 18 L20 6" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" />
                  </svg>
                  Done
                </span>
              </li>
            }
          </ul>
          <div class="grid grid-cols-2 gap-2">
            <div class="tile"><span class="tile-num">2</span><span class="tile-cap">Named owners</span></div>
            <div class="tile"><span class="tile-num">8</span><span class="tile-cap">Runbooks written</span></div>
          </div>
        </div>
      }

      @if (step() === 4) {
        <div class="morph-in flex flex-col gap-2">
          <span class="pnl-h">Retainer month 4</span>
          <ul class="grid grid-cols-3 gap-1.5">
            @for (t of maintain; track t.name) {
              <li class="ops-tile">
                <span class="pnl-label truncate">{{ t.name }}</span>
                <span class="pnum">{{ t.v }}</span>
              </li>
            }
          </ul>
          <ul class="flex flex-col gap-1">
            <li class="prow">
              <span class="prow-name flex-1">Model drift check</span>
              <span class="pill pill-ok">Within band</span>
            </li>
            <li class="prow">
              <span class="prow-name flex-1">Quarterly health report</span>
              <span class="pill pill-flat">Sent</span>
            </li>
          </ul>
        </div>
      }
    </app-panel-frame>
  `,
})
export class EngagementPanelComponent {
  step = input(0);

  protected readonly process = PROCESS;

  protected stepName(): string {
    return PROCESS[Math.min(Math.max(this.step(), 0), PROCESS.length - 1)].name;
  }

  protected readonly consult = [
    'Where does this decision get made today?',
    'Which report does nobody trust?',
    'What data are we allowed to touch?',
  ];

  protected readonly plan = [
    { week: 'W1', name: 'Discovery and data audit', state: 'Scoped' },
    { week: 'W3', name: 'First working increment', state: 'Scoped' },
    { week: 'W6', name: 'Handover and training', state: 'Scoped' },
  ];

  protected readonly build = [
    { what: 'Ingest and validation', done: true },
    { what: 'Reporting pack', done: true },
    { what: 'Forecast model', done: false },
  ];

  protected readonly enable = [
    'Documentation written and reviewed',
    'Two sessions run with your team',
    'Access and ownership transferred',
  ];

  protected readonly maintain = [
    { name: 'Uptime', v: '99.9%' },
    { name: 'Open issues', v: '0' },
    { name: 'Enhancements', v: '3' },
  ];
}
