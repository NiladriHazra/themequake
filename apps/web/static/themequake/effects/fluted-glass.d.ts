import type { Effect } from "../index.js";

/** A heavy pane of ribbed glass slides across and bends one theme into the other. */
declare const effect: Effect<{
  /** Colour. The colour of the glass. A hex colour, #dff3ee as made. */
  tint?: string;
  /** Strength of colour. How much the glass colours what is behind it. Pick a strong colour to see more of it. 0 to 1.8, 1 as made. */
  tone?: number;
  /** Frost. How blurred your page looks through the glass. 0 to 6, 1 as made. */
  frost?: number;
  /** Shine. The window that reflects in every rib. 0 to 5, 1 as made. */
  shine?: number;
  /** Width. How wide each rib of the glass is. 0.5 to 2.5, 1 as made. */
  ribs?: number;
  /** Bends the page. How far each rib pulls your page out of shape. 0.2 to 2, 1 as made. */
  bend?: number;
  /** Depth. How dark the grooves between the ribs are. 0 to 2.4, 1 as made. */
  groove?: number;
  /** Width. How much of your page the glass covers at once. 0.3 to 1.6, 1 as made. */
  wide?: number;
  /** Lean. Tilts the glass and its ribs. -0.6 to 0.6, 0 as made. */
  lean?: number;
  /** Bright edge. The light along the cut edge of the glass. 0 to 2.5, 1 as made. */
  edge?: number;
  /** Shadow. The shadow the glass drops on your page. 0 to 2, 1 as made. */
  shade?: number;
}>;
export default effect;
