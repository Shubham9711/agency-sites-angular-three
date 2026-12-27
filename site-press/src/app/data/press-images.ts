import type { StationImage } from "./story";

/**
 * Photography added for THE PRESS, beyond the seven station photographs in
 * story.ts. Every URL below was fetched before it was written down: HTTP 200,
 * content-type image/jpeg, and the pixel size recorded here was read from the
 * JPEG header of the delivered file, not guessed. Credits are required by the
 * Pexels licence and are rendered visibly next to every image.
 *
 *   /photos/18426836  200  image/jpeg   99,281 bytes  1200 x 802
 *   /photos/7640442   200  image/jpeg   91,912 bytes  1200 x 1200
 */

/** Front-page lead. */
export const LEAD_IMAGE: StationImage = {
  src: "https://images.pexels.com/photos/18426836/pexels-photo-18426836.jpeg?auto=compress&cs=tinysrgb&w=1200",
  alt: "Looking up inside a modern building: pale walls, a clad column and tall windows full of daylight.",
  credit: "Photo by Erik Mclean on Pexels",
  w: 1200,
  h: 802,
};

/** The Firm. Square crop, used in the masthead block of that page. */
export const FIRM_IMAGE: StationImage = {
  src: "https://images.pexels.com/photos/7640442/pexels-photo-7640442.jpeg?auto=compress&cs=tinysrgb&w=1200",
  alt: "Two colleagues talking across a desk spread with printed charts, a notebook and a ring binder.",
  credit: "Photo by Yan Krukau on Pexels",
  w: 1200,
  h: 1200,
};
