import type { Effect } from "../index.js";

/** The page settles to one quiet tone and rises again in the other theme. */
declare const effect: Effect<{
  /** Depth. 0.6 to 1, 1 as made. */
  depth?: number;
}>;
export default effect;
