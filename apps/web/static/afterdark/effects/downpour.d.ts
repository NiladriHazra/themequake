import type { Effect } from "../index.js";

/** The page fogs up behind wet glass. One pass of the wiper and it's night out. */
declare const effect: Effect<{
  /** Rain. 0.2 to 1, 0.86 as made. */
  rain?: number;
  /** Drop size. 0.5 to 2, 1 as made. */
  drops?: number;
  /** Fog. 0 to 1, 0.72 as made. */
  mist?: number;
  /** Runs. 0 to 2, 1 as made. */
  streak?: number;
  /** Lightning. 0 to 1.5, 0.6 as made. */
  storm?: number;
}>;
export default effect;
