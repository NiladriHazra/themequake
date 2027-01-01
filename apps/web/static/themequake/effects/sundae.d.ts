import type { Effect } from "../index.js";

/** Warm honey runs down the page, clear at its edges and deep where it gathers. */
declare const effect: Effect<{
  /** Flavour. A hex colour, #f2960c as made. */
  sauce?: string;
  /** Helping. 0.5 to 1.6, 1 as made. */
  thick?: number;
  /** Drip width. 0.6 to 2, 1 as made. */
  wide?: number;
  /** Clearness. 0 to 1, 0.85 as made. */
  clear?: number;
  /** Gloss. 0 to 2, 1 as made. */
  gloss?: number;
}>;
export default effect;
