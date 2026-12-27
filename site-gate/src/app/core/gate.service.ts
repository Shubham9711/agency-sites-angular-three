import { Injectable, signal } from '@angular/core';

/**
 * One tiny piece of shared state: has the gate finished opening?
 *
 * Pages wait on this before priming their entrances, otherwise every headline
 * would animate behind the closed preloader blades and the visitor would
 * arrive at an already-revealed page. It is deliberately impossible to wait
 * forever: the promise self-resolves after 6500ms whatever the preloader did,
 * and resolving twice is a no-op.
 */
@Injectable({ providedIn: 'root' })
export class GateService {
  readonly opened = signal(false);

  private resolve: () => void = () => undefined;
  private readonly promise = new Promise<void>((r) => {
    this.resolve = r;
  });

  constructor() {
    window.setTimeout(() => this.open(), 6500);
  }

  open(): void {
    if (this.opened()) return;
    this.opened.set(true);
    this.resolve();
  }

  /** Resolves as soon as the page is clear to animate. */
  ready(): Promise<void> {
    return this.promise;
  }
}
