import type { Effect } from "../index.js";

/** The new theme fills the page from below, with a surface that sloshes and settles. */
declare const effect: Effect<{
  /** Tint. A hex colour, #ffb35c as made. */
  tint?: string;
  /** Slosh. 0 to 2, 1 as made. */
  slosh?: number;
  /** Bubbles. 0 to 2, 1 as made. */
  bubbles?: number;
}>;
export default effect;
