import type { Effect } from "../index.js";

/** The page through a heat camera: it warms up from the button and cools into the other theme. */
declare const effect: Effect<{
  /** Heat. 0.4 to 1.6, 1 as made. */
  heat?: number;
  /** Softness. 0 to 2, 1 as made. */
  soft?: number;
  /** Shimmer. 0 to 2, 1 as made. */
  flow?: number;
}>;
export default effect;
