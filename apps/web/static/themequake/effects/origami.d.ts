import type { Effect } from "../index.js";

/** The page is a sheet of folded paper, and every fold turns over in one long wave. */
declare const effect: Effect<{
  /** Paper. A hex colour, #ff7a59 as made. */
  paper?: string;
  /** Fold size. 0.5 to 2, 1 as made. */
  size?: number;
  /** Wave. 0.2 to 3, 1.6 as made. */
  wave?: number;
  /** Lift. 0 to 2, 0.15 as made. */
  lift?: number;
  /** Colour. 0 to 1, 0.85 as made. */
  tone?: number;
}>;
export default effect;
