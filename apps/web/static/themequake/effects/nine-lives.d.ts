import type { Effect } from "../index.js";

/** A cat reaches over the top of your page, pats it twice, and rips it into strips. */
declare const effect: Effect<{
  /** Coat. A hex colour, #bd9468 as made. */
  fur?: string;
  /** Paw. 0.6 to 1.5, 1 as made. */
  claws?: number;
  /** Curl. 0.4 to 1.8, 1 as made. */
  curl?: number;
  /** Slant. -1 to 1, 0.35 as made. */
  slant?: number;
}>;
export default effect;
