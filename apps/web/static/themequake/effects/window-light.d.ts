import type { Effect } from "../index.js";

/** The light from a window crosses the page as if a whole day passed. */
declare const effect: Effect<{
  /** Sun. A hex colour, #ffcf8a as made. */
  sun?: string;
  /** Moon. A hex colour, #a9c2ff as made. */
  moon?: string;
  /** Panes. 1 to 4, 2 as made. */
  panes?: number;
  /** Softness. 0.3 to 2.5, 1 as made. */
  soft?: number;
}>;
export default effect;
