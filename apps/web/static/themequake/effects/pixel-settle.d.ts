import type { Effect } from "../index.js";

/** The page drops to large soft squares and sharpens again. */
declare const effect: Effect<{
  /** Largest square. 3 to 8, 6 as made. */
  size?: number;
  /** Grid. 0 to 3, 1 as made. */
  grid?: number;
}>;
export default effect;
