import type { Effect } from "../index.js";

/** Draw a circle in the air with sparks. Step through to the other side. */
declare const effect: Effect<{
  /** Sparks. A hex colour, #ff8a1f as made. */
  fire?: string;
  /** Size. 0.5 to 1.6, 1 as made. */
  ring?: number;
  /** Seal. 0 to 2, 1 as made. */
  glyph?: number;
  /** Spin. 0 to 3, 1 as made. */
  spin?: number;
  /** How many. 0 to 3000, 1500 as made. */
  many?: number;
  /** Streak. 0.2 to 3, 1 as made. */
  long?: number;
}>;
export default effect;
