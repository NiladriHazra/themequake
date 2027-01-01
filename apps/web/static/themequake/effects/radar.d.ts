import type { Effect } from "../index.js";

/** One sweep of a radar beam, and everything it passes glows and turns. */
declare const effect: Effect<{
  /** Screen. A hex colour, #4dffa0 as made. */
  phosphor?: string;
  /** Trail. 0.3 to 2, 1 as made. */
  trail?: number;
  /** Rings. 0 to 10, 5 as made. */
  rings?: number;
}>;
export default effect;
