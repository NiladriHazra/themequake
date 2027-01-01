import type { Effect } from "../index.js";

/** The screen shrinks to a line, then a dot, then switches back on. */
declare const effect: Effect<{
  /** Glow. A hex colour, #cfe4ff as made. */
  glow?: string;
  /** Lines. 0 to 2, 1 as made. */
  lines?: number;
  /** Curve. 0 to 2, 1 as made. */
  curve?: number;
}>;
export default effect;
