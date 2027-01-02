import type { Effect } from "../index.js";

/** The page rises and falls as six-sided stone columns, in one long wave. */
declare const effect: Effect<{
  /** Stone. A hex colour, #8b8f9c as made. */
  stone?: string;
  /** Column size. 0.5 to 2, 1 as made. */
  size?: number;
  /** Depth. 0.3 to 2, 1 as made. */
  tall?: number;
  /** Wave. 0.2 to 2.5, 1.1 as made. */
  wave?: number;
}>;
export default effect;
