import type { Effect } from "../index.js";

/** Snow settles over the page until it is white, then one gust clears it. */
declare const effect: Effect<{
  /** Snow. A hex colour, #f3f7ff as made. */
  snow?: string;
  /** Wind. 0.3 to 2, 1 as made. */
  wind?: number;
  /** Flakes. 0.3 to 2, 1 as made. */
  flakes?: number;
}>;
export default effect;
