import { Component, input } from '@angular/core';
import type { Instrument } from '../data/services';
import { AmcPanelComponent } from './amc-panel.component';
import { BoardPanelComponent } from './board-panel.component';
import { CurriculumPanelComponent } from './curriculum-panel.component';
import { FunnelPanelComponent } from './funnel-panel.component';
import { MatrixPanelComponent } from './matrix-panel.component';
import { MisPanelComponent } from './mis-panel.component';
import { PipelinePanelComponent } from './pipeline-panel.component';

/** Picks the illustrative panel that belongs to a pillar. */
@Component({
  selector: 'app-panel-host',
  standalone: true,
  imports: [
    AmcPanelComponent,
    BoardPanelComponent,
    CurriculumPanelComponent,
    FunnelPanelComponent,
    MatrixPanelComponent,
    MisPanelComponent,
    PipelinePanelComponent,
  ],
  template: `
    @if (kind() === 'lattice') {
      <app-curriculum-panel />
    }
    @if (kind() === 'graph') {
      <app-matrix-panel />
    }
    @if (kind() === 'pipeline') {
      <app-pipeline-panel />
    }
    @if (kind() === 'stack') {
      <app-board-panel />
    }
    @if (kind() === 'orbit') {
      <app-amc-panel />
    }
    @if (kind() === 'funnel') {
      <app-funnel-panel />
    }
    @if (kind() === 'ledger') {
      <app-mis-panel />
    }
  `,
})
export class PanelHostComponent {
  kind = input.required<Instrument>();
}
