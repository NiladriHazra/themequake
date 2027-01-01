import type { Effect } from "../index.js";

/** Lead lines draw themselves over the page, and the panes light up one by one. */
declare const effect: Effect<{
  /** First glass. A hex colour, #d7263d as made. */
  one?: string;
  /** Second glass. A hex colour, #1b6ca8 as made. */
  two?: string;
  /** Third glass. A hex colour, #f2a71b as made. */
  three?: string;
  /** Panes. 0.5 to 2, 1 as made. */
  size?: number;
  /** Lead. 0.5 to 2, 1 as made. */
  lead?: number;
}>;
export default effect;
