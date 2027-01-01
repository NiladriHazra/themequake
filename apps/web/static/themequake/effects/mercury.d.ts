import type { Effect } from "../index.js";

/** Liquid metal runs over the page, opens up and drains away in beads. */
declare const effect: Effect<{
  /** Metal. A hex colour, #f2f4f8 as made. */
  metal?: string;
  /** Beads. 0 to 1, 1 as made. */
  beads?: number;
  /** Thickness. 0.4 to 2, 1 as made. */
  thick?: number;
  /** Ripple. 0 to 2, 1 as made. */
  ripple?: number;
}>;
export default effect;
