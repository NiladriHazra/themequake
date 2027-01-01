import type { Effect } from "../index.js";

/** The page curves into a planet, and the line between day and night rolls across it. */
declare const effect: Effect<{
  /** Air. A hex colour, #6fb4ff as made. */
  air?: string;
  /** Planet. 0.5 to 0.95, 0.72 as made. */
  size?: number;
  /** Turns. 0 to 2, 1 as made. */
  spin?: number;
}>;
export default effect;
