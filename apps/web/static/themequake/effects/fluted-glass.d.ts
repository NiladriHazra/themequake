import type { Effect } from "../index.js";

/** A heavy pane of ribbed glass slides across and bends one theme into the other. */
declare const effect: Effect<{
  /** Glass. A hex colour, #dff3ee as made. */
  tint?: string;
  /** Rib width. 0.5 to 2.5, 1 as made. */
  ribs?: number;
  /** Bend. 0.2 to 2, 1 as made. */
  bend?: number;
  /** Pane. 0.3 to 1.6, 1 as made. */
  wide?: number;
}>;
export default effect;
