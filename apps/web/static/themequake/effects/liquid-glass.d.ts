import type { Effect } from "../index.js";

/** A drop of clear glass lands on your page and bends it. The other theme wells up inside, and it takes the page. */
declare const effect: Effect<{
  /** Tint. The colour of the glass. You see it in the curved rim. A hex colour, #e9f3ff as made. */
  tint?: string;
  /** Size. How big the drop is before it grows. 0.5 to 1.6, 1 as made. */
  size?: number;
  /** Thickness. How wide the curved rim of the glass is. 0.3 to 2.5, 1 as made. */
  thick?: number;
  /** Bend. How strongly the glass bends the page under it. 0 to 2.5, 1 as made. */
  bend?: number;
  /** Rainbow. How far the colours come apart in the rim. 0 to 3, 1 as made. */
  split?: number;
  /** Wobble. How much the drop trembles. 0 to 3, 1 as made. */
  wobble?: number;
  /** Beads. How many small drops it sheds. 0 to 7, 5 as made. */
  beads?: number;
  /** Bead size. How big the small drops are. 0.4 to 1.8, 1 as made. */
  bead?: number;
  /** Reach. How far the small drops run before they come back. 0.4 to 2, 1 as made. */
  reach?: number;
  /** Reflections. The window you see mirrored in the glass. 0 to 2.5, 1 as made. */
  shine?: number;
  /** Bright rim. The thin line of light round the edge. 0 to 3, 1 as made. */
  line?: number;
  /** Light on the page. The light the drop gathers and throws on your page. 0 to 4, 1 as made. */
  pool?: number;
  /** Shadow. The soft shadow under the drop. 0 to 2.5, 1 as made. */
  shadow?: number;
  /** Moves in. How far the drop slides towards the middle before it takes the page. 0 to 1.8, 1 as made. */
  drift?: number;
}>;
export default effect;
