import type { Effect } from "../index.js";

/** An old airport board clatters through every wrong page to find the right one. */
declare const effect: Effect<{
  /** Rows. 5 to 32, 10 as made. */
  rows?: number;
  /** Flaps. 1 to 14, 5 as made. */
  flaps?: number;
  /** Spread. 0 to 1, 1 as made. */
  wave?: number;
  /** Confusion. 0 to 1, 0.15 as made. */
  wrong?: number;
  /** Gap. 0 to 2.5, 0.8 as made. */
  gap?: number;
  /** Odd card. A hex colour, #ffc400 as made. */
  accent?: string;
}>;
export default effect;
