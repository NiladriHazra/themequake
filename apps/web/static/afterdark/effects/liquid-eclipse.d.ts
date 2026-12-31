import type { Effect } from "../index.js";

/** A drop of glass where the sun and the moon meet, then it floods. */
declare const effect: Effect<{
  /** Sun. A hex colour, #ff9a3c as made. */
  sun?: string;
  /** Size. 0.5 to 1.6, 1 as made. */
  big?: number;
  /** Bend. 0.2 to 2, 1 as made. */
  bend?: number;
  /** Colour split. 0 to 3, 1 as made. */
  split?: number;
  /** Wobble. 0 to 2, 1 as made. */
  wobble?: number;
  /** Corona. 0 to 2, 1 as made. */
  corona?: number;
}>;
export default effect;
