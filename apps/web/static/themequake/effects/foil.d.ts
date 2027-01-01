import type { Effect } from "../index.js";

/** The page turns to holographic foil under a passing light, and the theme changes along its brightest line. */
declare const effect: Effect<{
  /** Spread. 0.4 to 2, 1 as made. */
  spread?: number;
  /** Colour. 0 to 2, 1 as made. */
  colour?: number;
  /** Pattern. 0.4 to 2.5, 1 as made. */
  size?: number;
}>;
export default effect;
