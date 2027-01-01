import type { Effect } from "../index.js";

/** The page folds itself into a paper plane, one crease at a time, and flies away. */
declare const effect: Effect<{
  /** Back of the paper. A hex colour, #f2eee4 as made. */
  paper?: string;
  /** Bend. 0 to 2, 1 as made. */
  bend?: number;
  /** Grain. 0 to 2, 1 as made. */
  grain?: number;
}>;
export default effect;
