import type { Effect } from "../index.js";

/** A roller goes over the page in fresh strokes, and the paint is the other theme. */
declare const effect: Effect<{
  /** Roller. A hex colour, #fff3dc as made. */
  wool?: string;
  /** Handle. A hex colour, #ff5a36 as made. */
  grip?: string;
  /** Strokes. 2 to 9, 5 as made. */
  strips?: number;
  /** Rough edges. 0 to 2, 1 as made. */
  rough?: number;
  /** Wet shine. 0 to 2, 1 as made. */
  wet?: number;
}>;
export default effect;
