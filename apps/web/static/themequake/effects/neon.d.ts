import type { Effect } from "../index.js";

/** The outlines of the page light up as neon tubes, flicker once and hold. */
declare const effect: Effect<{
  /** Tube. A hex colour, #ff3d81 as made. */
  tube?: string;
  /** Second tube. A hex colour, #31d7ff as made. */
  second?: string;
  /** Glow. 0.2 to 2, 1 as made. */
  glow?: number;
  /** Flicker. 0 to 1, 0.6 as made. */
  flicker?: number;
}>;
export default effect;
