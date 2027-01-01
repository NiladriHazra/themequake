import type { Effect } from "../index.js";

/** The new page develops slowly out of blank paper under a red light. */
declare const effect: Effect<{
  /** Lamp. A hex colour, #ff2a14 as made. */
  lamp?: string;
  /** Ripple. 0 to 2, 1 as made. */
  bath?: number;
  /** Grain. 0 to 2, 0.8 as made. */
  grain?: number;
}>;
export default effect;
