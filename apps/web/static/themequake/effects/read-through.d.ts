import type { Effect } from "../index.js";

/** The theme changes line by line, in the order you would read it. */
declare const effect: Effect<{
  /** Softness. 0.05 to 1, 0.25 as made. */
  ease?: number;
}>;
export default effect;
