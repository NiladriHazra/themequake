import type { Effect } from "../index.js";

/** A rose window leads itself over the page, its panes light up one by one, and then clear one by one. */
declare const effect: Effect<{
  /** First glass. A hex colour, #c2183c as made. */
  one?: string;
  /** Second glass. A hex colour, #1450b8 as made. */
  two?: string;
  /** Third glass. A hex colour, #ffb52e as made. */
  three?: string;
  /** Panes. 0.5 to 2, 1 as made. */
  size?: number;
  /** Lead. 0.5 to 2, 1 as made. */
  lead?: number;
}>;
export default effect;
