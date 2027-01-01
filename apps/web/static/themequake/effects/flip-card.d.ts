import type { Effect } from "../index.js";

/** The page lifts off, turns over once and lands. */
declare const effect: Effect<{
  /** Lift. 0.3 to 2, 1 as made. */
  lift?: number;
  /** Corners. 0 to 0.2, 0.07 as made. */
  round?: number;
}>;
export default effect;
