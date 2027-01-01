import type { Effect } from "../index.js";

/** The page is one face of a turning block, and the other theme is on the next. */
declare const effect: Effect<{
  /** Distance. 0.1 to 1.2, 0.5 as made. */
  back?: number;
  /** Reflection. 0 to 1, 0.6 as made. */
  floor?: number;
  /** Lean. 0 to 2, 1 as made. */
  lean?: number;
}>;
export default effect;
