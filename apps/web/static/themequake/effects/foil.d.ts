import type { Effect } from "../index.js";

/** The page tilts like holographic foil, and the sheen carries the change across. */
declare const effect: Effect<{
  /** Tilt. 0.3 to 2, 1 as made. */
  tilt?: number;
  /** Colour. 0 to 2, 1 as made. */
  colour?: number;
  /** Pattern. 0.4 to 2.5, 1 as made. */
  size?: number;
}>;
export default effect;
