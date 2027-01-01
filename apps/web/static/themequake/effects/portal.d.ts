import type { Effect } from "../index.js";

/** Draw a circle in the air with sparks. Step through to the other side. */
declare const effect: Effect<{
  /** Fire. The colour of the ring, the sparks and the seal. A hex colour, #ff8a1f as made. */
  fire?: string;
  /** Size. How big the circle is before you step through. 0.5 to 1.6, 1 as made. */
  ring?: number;
  /** Brightness. How brightly the ring burns. 0.1 to 2.5, 1 as made. */
  heat?: number;
  /** Ragged edge. How much the edge of the ring flickers and tears. 0 to 5, 1 as made. */
  rough?: number;
  /** Sparks. How many sparks fly off the ring. 0 to 3000, 1500 as made. */
  many?: number;
  /** Spark size. How big each spark is. 0.4 to 3, 1 as made. */
  dot?: number;
  /** Streaks. How long a trail each spark leaves. 0.2 to 3, 1 as made. */
  long?: number;
  /** Gravity. How fast the sparks drop. 0 to 3, 1 as made. */
  fall?: number;
  /** Seal. How clearly you see the magic drawing inside the circle. 0 to 2, 1 as made. */
  glyph?: number;
  /** Spin. How fast the drawing turns. 0 to 3, 1 as made. */
  spin?: number;
  /** Firelight. How much the fire lights up the page around it. 0 to 3, 1 as made. */
  light?: number;
  /** Bends the page. How much your page is pulled in around the ring. 0 to 8, 1 as made. */
  bend?: number;
  /** Depth. How far away the other side looks through the ring. 0 to 3, 1 as made. */
  deep?: number;
}>;
export default effect;
