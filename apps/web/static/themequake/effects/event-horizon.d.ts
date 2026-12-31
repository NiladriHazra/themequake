import type { Effect } from "../index.js";

/** A black hole swallows your page, shuts, and spits the other one back out. */
declare const effect: Effect<{
  /** Disc. A hex colour, #ff8a3c as made. */
  disc?: string;
  /** Size. 0.4 to 1.8, 1 as made. */
  size?: number;
  /** Disc width. 1.5 to 8, 4.6 as made. */
  wide?: number;
  /** Tilt. 2 to 60, 13 as made. */
  tilt?: number;
  /** Roll. -60 to 60, -18 as made. */
  roll?: number;
  /** Swirl. 0 to 3, 1.1 as made. */
  swirl?: number;
  /** Bend. 0.3 to 1.4, 1 as made. */
  lens?: number;
  /** Glow. 0.2 to 2, 1 as made. */
  glow?: number;
}>;
export default effect;
