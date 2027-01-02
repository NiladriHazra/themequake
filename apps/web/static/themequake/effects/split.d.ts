import type { Effect } from "../index.js";

/** The page parts down the middle, and the other one is already there. */
declare const effect: Effect<{
  /** Depth. 0 to 2, 1 as made. */
  deep?: number;
}>;
export default effect;
