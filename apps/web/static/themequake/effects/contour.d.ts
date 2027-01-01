import type { Effect } from "../index.js";

/** Sheets of cut paper rise like a map, and the top one is the other theme. */
declare const effect: Effect<{
  /** Low. A hex colour, #123f5c as made. */
  low?: string;
  /** High. A hex colour, #f4b26b as made. */
  high?: string;
  /** Terrain. 0.2 to 1.8, 1 as made. */
  wild?: number;
}>;
export default effect;
