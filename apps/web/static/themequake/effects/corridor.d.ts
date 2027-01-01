import type { Effect } from "../index.js";

/** A page hangs inside the page, and another inside that. You fly through to the last one. */
declare const effect: Effect<{
  /** Twist. -1.5 to 1.5, 1 as made. */
  twist?: number;
  /** Frame. 0 to 2, 1 as made. */
  frame?: number;
  /** Depth. 0 to 2, 1 as made. */
  fog?: number;
}>;
export default effect;
