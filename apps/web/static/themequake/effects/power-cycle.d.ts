import type { Effect } from "../index.js";

/** An old television goes off and comes back. The picture falls to a line, a spot, an afterglow, then warms up, rolls once and catches. */
declare const effect: Effect<{
  /** Glow. A hex colour, #d6e6ff as made. */
  glow?: string;
  /** Lines. 0 to 2, 1 as made. */
  lines?: number;
  /** Curve. 0 to 2, 1 as made. */
  curve?: number;
  /** Roll. 0 to 2, 1 as made. */
  roll?: number;
}>;
export default effect;
