import type { Effect } from "../index.js";

/** Your page creases into a real Miura fold. Tilt it, and the other theme is on the far side of every pleat. */
declare const effect: Effect<{
  /** Pleats. How many pleats lie side by side. 4 to 20, 10 as made. */
  folds?: number;
  /** Zigzag. How sharply the creases go back and forth. 50 to 72, 62 as made. */
  slant?: number;
  /** How tight. How far the paper is folded shut. 0.6 to 1, 0.8 as made. */
  tight?: number;
  /** Creases. The light on each ridge and the shade beside it. 0 to 3, 1 as made. */
  crease?: number;
  /** Light and shade. How much lighter one side of a pleat is than the other. 0 to 1.6, 1 as made. */
  shade?: number;
  /** Paper grain. The fibres you see in the paper. 0 to 12, 1 as made. */
  grain?: number;
  /** Shine. How glossy the paper is. 0 to 4, 1 as made. */
  shine?: number;
  /** Tilt. How far the sheet is turned to show one side, then the other. 0 to 1.4, 1 as made. */
  tilt?: number;
  /** Wave. Whether the page folds all at once or one part after another. 0 to 1, 0.6 as made. */
  wave?: number;
}>;
export default effect;
