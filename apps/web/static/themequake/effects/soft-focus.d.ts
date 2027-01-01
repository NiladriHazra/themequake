import type { Effect } from "../index.js";

/** The page drifts out of focus and comes back sharp in the other theme. */
declare const effect: Effect<{
  /** Blur. 0.2 to 2.5, 1 as made. */
  blur?: number;
  /** Breath. 0 to 3, 1 as made. */
  breath?: number;
}>;
export default effect;
