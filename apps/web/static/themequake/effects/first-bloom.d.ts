import type { Effect } from "../index.js";

/** Flowers open all over the page, one after another, and night is at the heart of each. */
declare const effect: Effect<{
  /** First petal. A hex colour, #ff6f91 as made. */
  a?: string;
  /** Second petal. A hex colour, #ffb84d as made. */
  b?: string;
  /** Third petal. A hex colour, #7d6bff as made. */
  c?: string;
  /** Flower size. 0.6 to 1.8, 1 as made. */
  size?: number;
  /** Petals. 4 to 10, 5 as made. */
  petals?: number;
  /** Twirl. 0 to 2.5, 1 as made. */
  turn?: number;
  /** Depth. 0 to 2, 1 as made. */
  shade?: number;
}>;
export default effect;
