import type { Effect } from "../index.js";

/** The page breaks into the rings of a planet, goes round once and closes up again. */
declare const effect: Effect<{
  /** Planet. A hex colour, #e0a872 as made. */
  planet?: string;
  /** Tilt. 0.5 to 1.2, 1 as made. */
  tilt?: number;
  /** Gaps. 0.3 to 2, 1 as made. */
  gaps?: number;
}>;
export default effect;
