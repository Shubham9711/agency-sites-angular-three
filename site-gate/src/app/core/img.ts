/**
 * Image URL helper.
 *
 * Every photograph on this site comes from the verified Pexels entries in
 * data/story.ts. The host honours an exact w/h with fit=crop, so we always ask
 * for the exact box the layout declares. That way the container's
 * aspect-ratio and the delivered file agree and nothing is squashed, and no
 * image is ever served larger than it is drawn.
 */

export interface Crop {
  w: number;
  h: number;
}

/** 4:5 portrait - the chapter reel frame. Delivered 960x1200. */
export const PORTRAIT: Crop = { w: 960, h: 1200 };
/** 16:9 - the service page band. Delivered 1440x810. */
export const BAND: Crop = { w: 1440, h: 810 };

export function crop(src: string, box: Crop): string {
  const base = src.split('?')[0];
  return `${base}?auto=compress&cs=tinysrgb&w=${box.w}&h=${box.h}&fit=crop`;
}

export function ratio(box: Crop): string {
  return `${box.w} / ${box.h}`;
}
