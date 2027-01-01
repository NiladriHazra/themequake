import type { Effect } from "../index.js";

/** Your page creases into a Miura fold, closes like a fan, turns over, and opens as the other one. */
declare const effect: Effect<{
  /** Table. A hex colour, #e4532f as made. */
  table?: string;
  /** Folds. 4 to 16, 10 as made. */
  folds?: number;
  /** How tight. 0.4 to 0.95, 0.8 as made. */
  tight?: number;
  /** Zigzag. 50 to 80, 64 as made. */
  slant?: number;
  /** Shadow. 0 to 2, 1 as made. */
  shadow?: number;
}>;
export default effect;
