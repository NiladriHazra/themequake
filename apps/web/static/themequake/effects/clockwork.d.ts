import type { Effect } from "../index.js";

/** Interlocking gears cut from the page turn until the other theme clicks into place. */
declare const effect: Effect<{
  /** Brass. A hex colour, #d9a558 as made. */
  brass?: string;
  /** Gears. 0.6 to 1.8, 1 as made. */
  size?: number;
  /** Turns. 1 to 2, 1 as made. */
  turns?: number;
}>;
export default effect;
