import type { Effect } from "../index.js";

/** A focus pull runs out from the button, and the page behind it is sharp again in the other theme. */
declare const effect: Effect<{
  /** Blur. 0.2 to 2.5, 1 as made. */
  blur?: number;
  /** Breath. 0 to 3, 1 as made. */
  breath?: number;
  /** Depth. 0.3 to 1.5, 0.7 as made. */
  band?: number;
}>;
export default effect;
