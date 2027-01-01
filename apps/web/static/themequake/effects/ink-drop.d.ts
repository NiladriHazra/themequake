import type { Effect } from "../index.js";

/** Ink falls into clear water and unfolds in slow clouds until it fills the page. */
declare const effect: Effect<{
  /** Ink. A hex colour, #1b2a6b as made. */
  ink?: string;
  /** Curl. 0.2 to 2, 1 as made. */
  curl?: number;
  /** Thickness. 0.2 to 1.6, 1 as made. */
  dense?: number;
}>;
export default effect;
