import type { Effect } from "../index.js";

/** One thin line of light crosses the page, and the theme has changed behind it. */
declare const effect: Effect<{
  /** Light. A hex colour, #ffb27a as made. */
  light?: string;
  /** Lean. -0.6 to 0.6, 0.12 as made. */
  lean?: number;
  /** Glow. 0 to 2.5, 1 as made. */
  glow?: number;
}>;
export default effect;
