import type { Effect } from "../index.js";

/** The page folds into mirrors, turns once and unfolds as the other theme. */
declare const effect: Effect<{
  /** Mirrors. 3 to 10, 6 as made. */
  mirrors?: number;
  /** Turn. -2 to 2, 1 as made. */
  turn?: number;
  /** Colour. 0 to 2, 1 as made. */
  fringe?: number;
}>;
export default effect;
