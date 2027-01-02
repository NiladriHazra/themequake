import type { Effect } from "../index.js";

/** A steel cylinder rolls down the page and prints the other theme deep into the paper. */
declare const effect: Effect<{
  /** Depth. 0.3 to 2, 1 as made. */
  depth?: number;
  /** Paper grain. 0 to 2, 1 as made. */
  grain?: number;
}>;
export default effect;
