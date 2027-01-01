import type { Effect } from "../index.js";

/** Frost grows in from the edges, covers the page, then melts clear. */
declare const effect: Effect<{
  /** Frost. A hex colour, #dcecff as made. */
  frost?: string;
  /** Crystals. 0.5 to 2, 1 as made. */
  size?: number;
  /** Thickness. 0.3 to 1.5, 1 as made. */
  thick?: number;
}>;
export default effect;
