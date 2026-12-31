import type { Effect } from "../index.js";

/** One hand, one pull, and the page is a sheet of silk leaving the room. */
declare const effect: Effect<{
  /** Stiffness. 0 to 1, 0.35 as made. */
  stiff?: number;
  /** Flutter. 0 to 2, 0.8 as made. */
  flutter?: number;
  /** Silk. 0 to 2, 0.9 as made. */
  shine?: number;
  /** Weave. 0 to 1.5, 0.4 as made. */
  weave?: number;
}>;
export default effect;
