import type { Effect } from "../index.js";

/** The letters swell, and inked bands of colour pour out of them until the page is a poster. */
declare const effect: Effect<{
  /** Colour. A hex colour, #f0441c as made. */
  letters?: string;
  /** Swelling. 0.2 to 1.6, 1 as made. */
  fat?: number;
  /** Wobble. 0 to 2.5, 1 as made. */
  jelly?: number;
  /** Width. 0.5 to 2.2, 1 as made. */
  band?: number;
  /** Running out. 0 to 2.5, 1 as made. */
  run?: number;
  /** How wet. 0 to 1.8, 1 as made. */
  flow?: number;
  /** Colour shift. -150 to 150, 0 as made. */
  hue?: number;
  /** Colour strength. 0 to 1.4, 1 as made. */
  vivid?: number;
  /** Ink. A hex colour, #1e1412 as made. */
  ink?: string;
  /** Outline. 0 to 2.5, 1 as made. */
  rim?: number;
  /** Lines. 0 to 3, 1 as made. */
  pen?: number;
  /** Worn print. 0 to 4, 1 as made. */
  worn?: number;
  /** Poster pictures. 0 to 1, 1 as made. */
  duo?: number;
}>;
export default effect;
