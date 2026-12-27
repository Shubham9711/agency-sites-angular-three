import { DestroyRef, Signal, inject, signal } from '@angular/core';

/** Signal that tracks a CSS media query. Call from an injection context. */
export function mediaSignal(query: string): Signal<boolean> {
  const s = signal(false);
  const mq = window.matchMedia(query);
  s.set(mq.matches);
  const onChange = () => s.set(mq.matches);
  mq.addEventListener('change', onChange);
  inject(DestroyRef).onDestroy(() => mq.removeEventListener('change', onChange));
  return s.asReadonly();
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
