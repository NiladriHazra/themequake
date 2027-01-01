import type { Effect } from "../index.js";

/** Old lines go red and slide out, and new lines come in green. */
declare const effect: Effect<{
  /** Removed. A hex colour, #ff4d5e as made. */
  gone?: string;
  /** Added. A hex colour, #2fd07a as made. */
  added?: string;
  /** Lines. 8 to 36, 20 as made. */
  rows?: number;
}>;
export default effect;
