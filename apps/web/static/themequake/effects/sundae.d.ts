import type { Effect } from "../index.js";

/** Strawberry sauce runs down the page, sprinkles and all. Night is the flavour underneath. */
declare const effect: Effect<{
  /** Flavour. A hex colour, #f2386b as made. */
  sauce?: string;
  /** Helping. 0.5 to 1.6, 1 as made. */
  thick?: number;
  /** Drip width. 0.6 to 2, 1 as made. */
  wide?: number;
  /** Gloss. 0 to 2, 1 as made. */
  gloss?: number;
  /** Sprinkles. 0 to 2, 1 as made. */
  bits?: number;
}>;
export default effect;
