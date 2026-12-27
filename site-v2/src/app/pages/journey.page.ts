import { Component } from '@angular/core';
import { IntroComponent } from '../sections/intro.component';
import { StationRailComponent } from '../sections/station-rail.component';
import { JourneyComponent } from '../sections/journey.component';
import { FirmComponent } from '../sections/firm.component';
import { ContactComponent } from '../sections/contact.component';

/** The single-page journey: open, walk the floor, meet the firm, get in touch. */
@Component({
  selector: 'app-journey-page',
  standalone: true,
  imports: [IntroComponent, StationRailComponent, JourneyComponent, FirmComponent, ContactComponent],
  template: `
    <app-intro />
    <app-station-rail />
    <app-journey />
    <app-firm />
    <app-contact />
  `,
})
export class JourneyPage {}
