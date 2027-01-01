import type { Effect } from "../index.js";

/** A zip runs down the middle of the page and it falls open on the other theme. */
declare const effect: Effect<{
  /** Metal. A hex colour, #d9b25f as made. */
  metal?: string;
  /** Teeth. 0.6 to 1.8, 1 as made. */
  teeth?: number;
  /** Shadow. 0 to 2, 1 as made. */
  lining?: number;
}>;
export default effect;
