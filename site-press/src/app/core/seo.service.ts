import { Injectable, inject } from "@angular/core";
import { Meta, Title } from "@angular/platform-browser";

export const SITE_ORIGIN = "https://northwind-advisory.example";

export type PageSeo = {
  /** Without the site suffix. */
  title: string;
  description: string;
  /** Path beginning with a slash. */
  path: string;
  image?: { src: string; alt: string; w: number; h: number };
};

/**
 * Per-route title, description, canonical and Open Graph tags. Small on
 * purpose: no third-party SEO package, just the platform Meta/Title services.
 */
@Injectable({ providedIn: "root" })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  apply(page: PageSeo): void {
    const fullTitle = `${page.title} | Northwind Advisory`;
    const url = SITE_ORIGIN + page.path;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: "description", content: page.description });

    this.meta.updateTag({ property: "og:title", content: fullTitle });
    this.meta.updateTag({ property: "og:description", content: page.description });
    this.meta.updateTag({ property: "og:url", content: url });
    this.meta.updateTag({ property: "og:type", content: "website" });

    this.meta.updateTag({ name: "twitter:title", content: fullTitle });
    this.meta.updateTag({ name: "twitter:description", content: page.description });

    if (page.image) {
      this.meta.updateTag({ property: "og:image", content: page.image.src });
      this.meta.updateTag({ property: "og:image:alt", content: page.image.alt });
      this.meta.updateTag({ property: "og:image:width", content: String(page.image.w) });
      this.meta.updateTag({ property: "og:image:height", content: String(page.image.h) });
      this.meta.updateTag({ name: "twitter:image", content: page.image.src });
    }

    this.setCanonical(url);
  }

  private setCanonical(url: string): void {
    if (typeof document === "undefined") return;
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", url);
  }
}
