import type { Effect } from "../index.js";

/** A moon rabbit bounces across your words, curls up, and dives into the night. The splash takes the page. */
declare const effect: Effect<{
  /** Moonlight. A hex colour, #ffe9a8 as made. */
  glow?: string;
  /** Rabbit. 0.5 to 2, 1 as made. */
  size?: number;
  /** Hops. 2 to 6, 3 as made. */
  hops?: number;
  /** Height. 0.3 to 2, 1 as made. */
  high?: number;
  /** Ripple. 0 to 2.5, 1 as made. */
  ripple?: number;
}>;
export default effect;
