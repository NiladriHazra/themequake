import type { Effect } from "../index.js";

/** Your page creases into a real Miura fold. Tilt it, and the other theme is on the far side of every pleat. */
declare const effect: Effect<{
  /** Folds. 4 to 20, 10 as made. */
  folds?: number;
  /** How tight. 0.6 to 1, 0.8 as made. */
  tight?: number;
  /** Zigzag. 50 to 72, 62 as made. */
  slant?: number;
  /** Wave. 0 to 1, 0.6 as made. */
  wave?: number;
  /** Shine. 0 to 2, 1 as made. */
  shine?: number;
}>;
export default effect;
