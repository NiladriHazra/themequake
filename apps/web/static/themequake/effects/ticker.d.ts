import type { Effect } from "../index.js";

/** Every row runs off sideways like tape, with the new page printed behind it. */
declare const effect: Effect<{
  /** Rows. 5 to 24, 12 as made. */
  rows?: number;
  /** Depth. 0 to 2, 1 as made. */
  shade?: number;
  /** Blur. 0 to 2, 1 as made. */
  blur?: number;
}>;
export default effect;
