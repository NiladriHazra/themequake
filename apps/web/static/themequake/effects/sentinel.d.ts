import type { Effect } from "../index.js";

/** A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the page lets go in heavy pieces. */
declare const effect: Effect<{
  /** Cut. A hex colour, #ffc46b as made. */
  sparks?: string;
  /** Shield. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Bounces. 1 to 6, 3 as made. */
  bounces?: number;
  /** Spin. 0 to 3, 1 as made. */
  spin?: number;
  /** Blast. 0.2 to 2.5, 1 as made. */
  push?: number;
  /** Shake. 0 to 2, 1 as made. */
  shake?: number;
}>;
export default effect;
