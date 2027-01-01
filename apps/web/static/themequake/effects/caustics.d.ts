import type { Effect } from "../index.js";

/** A sheet of clear water runs out from the button with the other theme under it, and the light plays in it until it settles. */
declare const effect: Effect<{
  /** Water. A hex colour, #3fc7e6 as made. */
  water?: string;
  /** Light. 0 to 2, 1 as made. */
  light?: number;
  /** Depth. 0.3 to 2, 1 as made. */
  depth?: number;
}>;
export default effect;
