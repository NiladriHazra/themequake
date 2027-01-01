import type { Effect } from "../index.js";

/** The page turns in rings like a safe dial until every ring lines up. */
declare const effect: Effect<{
  /** Rings. 3 to 9, 6 as made. */
  rings?: number;
  /** Metal. A hex colour, #c9cdd6 as made. */
  metal?: string;
  /** Turns. 1 to 2, 1 as made. */
  turns?: number;
  /** Click. 0 to 2, 1 as made. */
  click?: number;
}>;
export default effect;
