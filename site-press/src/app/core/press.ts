import { SERVICES } from "../data/services";
import { STATIONS } from "../data/story";

/**
 * THE PRESS runs on its own ink set. The hex values carried in services.ts and
 * story.ts belong to the 3D designs and fight a warm paper ground, so each
 * pillar is re-keyed here to a muted printing ink. Copy is untouched.
 */
export const SECTION_INK: Record<string, string> = {
  "ai-education": "#8a5a1b",
  "ai-consulting": "#1d5150",
  "data-science-engineering": "#2b3f66",
  "web-app-development": "#a93a1d",
  "amc-digital-products": "#4b4753",
  "growth-marketing": "#7c3a59",
  "accounting-bookkeeping": "#4a4a7a",
};

export const inkFor = (slug: string): string => SECTION_INK[slug] ?? "#15120d";

/** Pillar index entries: the service record plus its verified photograph. */
export const PILLARS = SERVICES.map((service) => {
  const station = STATIONS.find((s) => s.slug === service.slug);
  return {
    service,
    station,
    image: station?.image,
    ink: inkFor(service.slug),
  };
});

export type Pillar = (typeof PILLARS)[number];

export const pillarFor = (slug: string): Pillar | undefined =>
  PILLARS.find((p) => p.service.slug === slug);

export const pillarNeighbours = (slug: string) => {
  const i = PILLARS.findIndex((p) => p.service.slug === slug);
  if (i < 0) return { prev: undefined, next: undefined };
  return {
    prev: i > 0 ? PILLARS[i - 1] : PILLARS[PILLARS.length - 1],
    next: i < PILLARS.length - 1 ? PILLARS[i + 1] : PILLARS[0],
  };
};

/** Builds a mailto: URL. No backend exists, so this is the honest fallback. */
export function mailtoUrl(to: string, subject: string, body: string): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
