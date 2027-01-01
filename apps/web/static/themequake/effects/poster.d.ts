import type { Effect } from "../index.js";

/** The letters swell, and inked bands of colour pour out of them until the page is a poster. */
declare const effect: Effect<{
  /** Letters. A hex colour, #f0441c as made. */
  letters?: string;
  /** Ink. A hex colour, #1e1412 as made. */
  ink?: string;
  /** Band width. 0.5 to 2.2, 1 as made. */
  band?: number;
  /** How wet. 0 to 1.8, 1 as made. */
  flow?: number;
}>;
export default effect;
