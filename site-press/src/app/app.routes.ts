import { Routes } from "@angular/router";

/**
 * Four destinations. Everything but the front page is lazy, so the initial
 * download is the shell, the masthead and the front page and nothing else.
 */
export const routes: Routes = [
  {
    path: "",
    pathMatch: "full",
    loadComponent: () => import("./pages/front.component").then((m) => m.FrontComponent),
  },
  {
    path: "pillars",
    pathMatch: "full",
    redirectTo: "/",
  },
  {
    path: "pillars/:slug",
    loadComponent: () => import("./pages/pillar.component").then((m) => m.PillarComponent),
  },
  {
    path: "firm",
    loadComponent: () => import("./pages/firm.component").then((m) => m.FirmComponent),
  },
  {
    path: "contact",
    loadComponent: () => import("./pages/contact.component").then((m) => m.ContactComponent),
  },
  {
    path: "**",
    loadComponent: () => import("./pages/not-found.component").then((m) => m.NotFoundComponent),
  },
];
