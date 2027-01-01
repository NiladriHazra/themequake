import type { Effect } from "../index.js";

/** Warm light passes down the page once and leaves the night behind it. */
declare const effect: Effect<{
  /** Light. A hex colour, #ff9d6b as made. */
  light?: string;
  /** Warmth. 0 to 2, 1 as made. */
  warm?: number;
  /** Softness. 0.2 to 2, 1 as made. */
  soft?: number;
  /** Lean. -1 to 1, 0.35 as made. */
  tilt?: number;
}>;
export default effect;
