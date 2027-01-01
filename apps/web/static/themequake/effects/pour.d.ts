import type { Effect } from "../index.js";

/** The new theme fills the page from below, with a surface that sloshes and settles. */
declare const effect: Effect<{
  /** Colour. The colour of the liquid. A hex colour, #ffb35c as made. */
  tint?: string;
  /** Strength of colour. How much the liquid colours your new page while it fills. 0 to 2.5, 1 as made. */
  deep?: number;
  /** Bends the page. How much your page wobbles under the liquid. 0 to 5, 1 as made. */
  bend?: number;
  /** Light shafts. Soft light that falls through the surface. 0 to 4, 1 as made. */
  rays?: number;
  /** Slosh. How high the waves go. 0 to 2, 1 as made. */
  slosh?: number;
  /** Wave length. A few long waves, or many short ones. 0.4 to 2.5, 1 as made. */
  long?: number;
  /** Wave speed. How fast the waves roll. It doesn't change how fast the page fills. 0.2 to 2.5, 1 as made. */
  fast?: number;
  /** Seen from above. How far you look down onto the top of the liquid. 0 to 4, 1 as made. */
  tilt?: number;
  /** Bright edge. The line of light where the liquid meets the glass. 0 to 2.5, 1 as made. */
  rim?: number;
  /** How many. How many bubbles rise through the liquid. 0 to 5, 1 as made. */
  bubbles?: number;
  /** Size. How big the bubbles are. 0.4 to 1.7, 1 as made. */
  big?: number;
  /** Rising speed. How fast the bubbles rise. 0.1 to 3, 1 as made. */
  rise?: number;
}>;
export default effect;
