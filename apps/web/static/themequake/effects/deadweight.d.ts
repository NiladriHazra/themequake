import type { Effect } from "../index.js";

/** Twenty kilos of iron lands on the page. Everything on it falls off. */
declare const effect: Effect<{
  /** Gravity. 0.8 to 7, 3.6 as made. */
  gravity?: number;
  /** Bounce. 0 to 0.7, 0.28 as made. */
  bounce?: number;
  /** Kick. 0 to 3, 1 as made. */
  kick?: number;
  /** Weight. 0.5 to 1.6, 1 as made. */
  weight?: number;
  /** Climb back. 0.15 to 1, 0.55 as made. */
  climb?: number;
}>;
export default effect;
