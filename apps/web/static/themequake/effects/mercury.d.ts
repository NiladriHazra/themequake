import type { Effect } from "../index.js";

/** Liquid metal runs over the page, opens up and drains away in beads. */
declare const effect: Effect<{
  /** Colour. Silver, gold, or any metal you like. A hex colour, #f2f4f8 as made. */
  metal?: string;
  /** Thickness. How high the metal stands on the page. 0.4 to 2, 1 as made. */
  thick?: number;
  /** Ripples. How uneven the surface is. 0 to 2, 1 as made. */
  ripple?: number;
  /** Ripple speed. How fast the ripples move. Press play to see it. 0 to 6, 1 as made. */
  flow?: number;
  /** Reflection. How clearly your page is mirrored in the metal. 0 to 1, 0.34 as made. */
  mirror?: number;
  /** Studio lights. The two bright lamps you see in the metal. 0 to 2, 1 as made. */
  lights?: number;
  /** Glow. How far the brightest spots spread. 0 to 1.5, 0.25 as made. */
  glow?: number;
  /** Shadow. The shadow the metal throws on your page. 0 to 1, 0.42 as made. */
  shade?: number;
  /** Fingers. How many fingers the metal runs out in. 3 to 18, 11 as made. */
  fingers?: number;
  /** Stickiness. How much the metal clings to itself. 0.04 to 0.34, 0.16 as made. */
  goo?: number;
}>;
export default effect;
