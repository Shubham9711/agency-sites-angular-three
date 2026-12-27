import { ApplicationConfig, provideZoneChangeDetection } from "@angular/core";
import {
  provideRouter,
  withHashLocation,
  withComponentInputBinding,
  withInMemoryScrolling,
} from "@angular/router";

import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withHashLocation(),
      withComponentInputBinding(),
      // Native scrolling only: no smooth-scroll library is loaded anywhere in
      // this build, so the browser's own scroll (and the reader's
      // prefers-reduced-motion setting) is always respected.
      withInMemoryScrolling({
        scrollPositionRestoration: "enabled",
        anchorScrolling: "enabled",
      }),
    ),
  ],
};
