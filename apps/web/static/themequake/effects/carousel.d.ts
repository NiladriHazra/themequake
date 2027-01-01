import type { Effect } from "../index.js";

/** A slide projector clicks, goes dark for a beat, and drops the next slide in. */
declare const effect: Effect<{
  /** Bulb. A hex colour, #ffd9a0 as made. */
  bulb?: string;
  /** Focus. 0 to 2, 1 as made. */
  focus?: number;
  /** Dust. 0 to 2, 1 as made. */
  dust?: number;
}>;
export default effect;
