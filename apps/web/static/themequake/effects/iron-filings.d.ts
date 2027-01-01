import type { Effect } from "../index.js";

/** The page turns to filings that swing along a magnet’s field and settle again. */
declare const effect: Effect<{
  /** Filing. 0.5 to 2, 1 as made. */
  size?: number;
  /** Shine. 0 to 2, 1 as made. */
  shine?: number;
  /** Pull. 0.2 to 2, 1 as made. */
  pull?: number;
}>;
export default effect;
