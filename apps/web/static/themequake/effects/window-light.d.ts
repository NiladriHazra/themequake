import type { Effect } from "../index.js";

/** The light from a window crosses the page as if a whole day passed. */
declare const effect: Effect<{
  /** Sunlight. A hex colour, #ffcf8a as made. */
  sun?: string;
  /** Moonlight. A hex colour, #a9c2ff as made. */
  moon?: string;
  /** Dark room. 0 to 1.3, 1 as made. */
  dim?: number;
  /** Soft edges. 0.3 to 2.5, 1 as made. */
  soft?: number;
  /** Dust. 0 to 5, 1 as made. */
  dust?: number;
  /** Size. 0.6 to 1.5, 1 as made. */
  size?: number;
  /** Panes across. 1 to 4, 2 as made. */
  panes?: number;
  /** Panes down. 1 to 6, 3 as made. */
  rows?: number;
  /** Bars. 0.004 to 0.07, 0.02 as made. */
  bars?: number;
  /** Slant. 0 to 1.6, 1 as made. */
  slant?: number;
  /** Leaves. 0 to 1, 0.62 as made. */
  leaves?: number;
  /** Wind. 0 to 4, 1 as made. */
  wind?: number;
}>;
export default effect;
