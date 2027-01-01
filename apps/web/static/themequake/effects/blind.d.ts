import type { Effect } from "../index.js";

/** A monkey grabs the bar and rides the blind down. Three good yanks and it is night. */
declare const effect: Effect<{
  /** Monkey. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Bar. A hex colour, #d79a5b as made. */
  wood?: string;
  /** Weight. 0 to 2.5, 1 as made. */
  sag?: number;
  /** Swing. 0 to 2, 1 as made. */
  swing?: number;
}>;
export default effect;
