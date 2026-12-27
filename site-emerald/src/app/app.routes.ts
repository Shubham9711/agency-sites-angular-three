import { Routes } from '@angular/router';
import { JourneyPage } from './pages/journey.page';

export const routes: Routes = [
  { path: '', component: JourneyPage },
  // Lazy so three.js only downloads with the pages that need it.
  { path: 'services/:slug', loadComponent: () => import('./pages/service.page').then((m) => m.ServicePage) },
  { path: '**', redirectTo: '' },
];
