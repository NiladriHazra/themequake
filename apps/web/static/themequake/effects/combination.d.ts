import type { Effect } from "../index.js";

/** The page turns in rings like a safe dial until every ring lines up. */
declare const effect: Effect<{
  /** Rings. 3 to 9, 5 as made. */
  rings?: number;
  /** Turns. 1 to 3, 1 as made. */
  turns?: number;
  /** Starts with. undefined to undefined, outside as made. */
  order?: number;
  /** One by one. 0 to 1.3, 1 as made. */
  late?: number;
  /** Click. 0 to 4, 1 as made. */
  click?: number;
  /** Colour. A hex colour, #c9cdd6 as made. */
  metal?: string;
  /** Edge width. 0.4 to 3.5, 1 as made. */
  lip?: number;
  /** Shine. 0 to 5, 1 as made. */
  shine?: number;
  /** Scale. 0 to 1.8, 1 as made. */
  marks?: number;
  /** Depth. 0 to 3, 1 as made. */
  deep?: number;
  /** Bright circle. 0 to 6, 1 as made. */
  glow?: number;
}>;
export default effect;
