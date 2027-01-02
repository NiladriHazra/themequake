import type { Effect } from "../index.js";

/** A drop of clear glass lands on your page and bends it. The other theme wells up inside, and it takes the page. */
declare const effect: Effect<{
  /** Tint. A hex colour, #e9f3ff as made. */
  tint?: string;
  /** Bend. 0 to 2.5, 1 as made. */
  bend?: number;
  /** Thickness. 0.3 to 2.5, 1 as made. */
  thick?: number;
  /** Wobble. 0 to 3, 1 as made. */
  wobble?: number;
  /** Beads. 0 to 7, 5 as made. */
  beads?: number;
  /** Rainbow. 0 to 3, 1 as made. */
  split?: number;
}>;
export default effect;
