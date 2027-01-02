import type { Effect } from "../index.js";

/** The signal slips for a moment, and the right page locks back in. */
declare const effect: Effect<{
  /** Amount. 0.2 to 2, 1 as made. */
  amount?: number;
  /** Colour split. 0 to 2, 1 as made. */
  split?: number;
  /** Blocks. 0.5 to 2, 1 as made. */
  blocks?: number;
}>;
export default effect;
