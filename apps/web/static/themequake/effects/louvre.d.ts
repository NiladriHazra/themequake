import type { Effect } from "../index.js";

/** Thick slats turn in one wave, with the other theme on their backs and light running over their edges. */
declare const effect: Effect<{
  /** Slats. 0.4 to 2.5, 1 as made. */
  slats?: number;
  /** Wave. 0 to 2, 0.9 as made. */
  wave?: number;
  /** Thickness. 0.04 to 0.3, 0.13 as made. */
  thick?: number;
  /** Shade. 0 to 1.6, 1 as made. */
  shade?: number;
}>;
export default effect;
