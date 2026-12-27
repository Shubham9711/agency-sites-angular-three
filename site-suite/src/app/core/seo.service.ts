import { Injectable } from '@angular/core';

/** Sets the document title and meta description for a route. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  set(title: string, description: string): void {
    document.title = title;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'description');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', description);
  }
}
