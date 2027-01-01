import type { Effect } from "../index.js";

/** Fine cracks run through the page, fill with gold, and heal into the other one. */
declare const effect: Effect<{
  /** Gold. A hex colour, #f2b23e as made. */
  gold?: string;
  /** Piece size. 0.5 to 2, 1 as made. */
  size?: number;
  /** Seam. 0.3 to 2.5, 1 as made. */
  wide?: number;
  /** Shine. 0 to 2, 1 as made. */
  shine?: number;
}>;
export default effect;
