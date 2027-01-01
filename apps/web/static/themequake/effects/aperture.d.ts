import type { Effect } from "../index.js";

/** Camera blades close over the page and open on the other one. */
declare const effect: Effect<{
  /** Blades. A hex colour, #3a3d44 as made. */
  metal?: string;
  /** Number of blades. 5 to 12, 9 as made. */
  blades?: number;
  /** Turn. 0 to 2, 1 as made. */
  turn?: number;
  /** Shine. 0 to 2, 1 as made. */
  shine?: number;
}>;
export default effect;
