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

const match = (q: string): boolean => {
  try {
    return window.matchMedia(q).matches;
  } catch {
    return false;
  }
};

export const reducedMotion = () => match('(prefers-reduced-motion: reduce)');
export const finePointer = () => match('(hover: hover) and (pointer: fine)');
export const coarsePointer = () => match('(hover: none), (pointer: coarse)');
export const isMobile = () => match('(max-width: 767px)');
