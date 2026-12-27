/**
 * Real readiness tracking for the preloader.
 *
 * The counter reports work that has actually finished: the webfont set, and a
 * short list of above-the-fold images. It is not a timer dressed up as
 * progress. Every unit resolves on success OR failure, so a blocked CDN or an
 * offline visitor still reaches 100%.
 */

export interface ReadinessOptions {
  /** Image URLs to warm before the gate opens. Keep this list short. */
  images: string[];
  /** Hard ceiling. The gate opens at this point no matter what. */
  timeoutMs: number;
  /** Called with 0..1 whenever a unit lands. */
  onProgress: (fraction: number) => void;
}

export interface Readiness {
  /** Resolves when everything landed, or when the hard timeout fired. */
  done: Promise<void>;
  /** Cancels outstanding work and resolves `done` immediately. */
  cancel: () => void;
}

export function trackReadiness(opts: ReadinessOptions): Readiness {
  // One unit for fonts, one per image.
  const total = 1 + opts.images.length;
  let landed = 0;
  let settled = false;
  let resolveDone: () => void = () => undefined;
  const loaders: HTMLImageElement[] = [];

  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  const finish = () => {
    if (settled) return;
    settled = true;
    window.clearTimeout(timer);
    for (const img of loaders) {
      img.onload = null;
      img.onerror = null;
    }
    opts.onProgress(1);
    resolveDone();
  };

  const land = () => {
    if (settled) return;
    landed += 1;
    opts.onProgress(Math.min(1, landed / total));
    if (landed >= total) finish();
  };

  const timer = window.setTimeout(finish, Math.max(400, opts.timeoutMs));

  // Fonts. Treated as landed if the API is missing or rejects.
  const fontSet = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (fontSet && typeof fontSet.ready?.then === 'function') {
    fontSet.ready.then(land, land);
  } else {
    land();
  }

  // Images.
  for (const src of opts.images) {
    const img = new Image();
    img.decoding = 'async';
    loaders.push(img);
    img.onload = land;
    img.onerror = land;
    img.src = src;
    // A cached image can be complete before the handlers attach.
    if (img.complete) land();
  }

  if (total === 1 && landed >= total) finish();

  return { done, cancel: finish };
}
