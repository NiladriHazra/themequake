import type { Effect } from "../index.js";

/** The page loosens into glowing dust, drifts, and gathers into the other one. */
declare const effect: Effect<{
  /** Gas. A hex colour, #ff4f8b as made. */
  one?: string;
  /** Second gas. A hex colour, #3f7bff as made. */
  two?: string;
  /** Drift. 0.3 to 2, 1 as made. */
  drift?: number;
  /** Stars. 0 to 2, 1 as made. */
  stars?: number;
}>;
export default effect;
