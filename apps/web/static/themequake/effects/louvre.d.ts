import type { Effect } from "../index.js";

/** Tall slats turn together in a quick wave, with the other theme on their backs. */
declare const effect: Effect<{
  /** Slats. 0.4 to 2.5, 1 as made. */
  slats?: number;
  /** Wave. 0 to 2, 0.7 as made. */
  wave?: number;
  /** Shade. 0 to 1.6, 1 as made. */
  shade?: number;
}>;
export default effect;
