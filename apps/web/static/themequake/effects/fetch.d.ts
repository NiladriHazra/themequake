import type { Effect } from "../index.js";

/** A puppy trots in, bows, takes your page by the corner and runs off with it. */
declare const effect: Effect<{
  /** Puppy. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Creases. 0 to 2, 1 as made. */
  fold?: number;
  /** Drag. 0.3 to 3, 1.3 as made. */
  lag?: number;
  /** Wag. 0 to 3, 1 as made. */
  wag?: number;
}>;
export default effect;
