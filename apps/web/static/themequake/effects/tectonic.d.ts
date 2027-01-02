import type { Effect } from "../index.js";

/** The page cracks into plates that drift apart over the light underneath. */
declare const effect: Effect<{
  /** Light. A hex colour, #ff6a1a as made. */
  heat?: string;
  /** Drift. 0.3 to 2, 1 as made. */
  drift?: number;
  /** Glow. 0.2 to 2, 1 as made. */
  glow?: number;
}>;
export default effect;
