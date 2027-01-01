import type { Effect } from "../index.js";

/** The ink lifts off, the next page is pressed into thick paper, and fresh ink comes up. */
declare const effect: Effect<{
  /** Depth. 0.3 to 2, 1 as made. */
  depth?: number;
  /** Paper grain. 0 to 2, 1 as made. */
  grain?: number;
}>;
export default effect;
