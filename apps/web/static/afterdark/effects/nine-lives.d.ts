import type { Effect } from "../index.js";

/** Something behind the page puts a paw through it. */
declare const effect: Effect<{
  /** Eyes. A hex colour, #b8f23c as made. */
  eyes?: string;
  /** Fur. A hex colour, #1b1b20 as made. */
  fur?: string;
  /** Spread. 0.5 to 1.6, 1 as made. */
  claws?: number;
  /** Curl. 0.4 to 1.8, 1 as made. */
  curl?: number;
  /** Slant. -1 to 1, 0.5 as made. */
  slant?: number;
}>;
export default effect;
