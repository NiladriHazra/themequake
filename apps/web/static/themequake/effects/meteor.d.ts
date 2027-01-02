import type { Effect } from "../index.js";

/** A rock falls right across your page, lands by your switch, and the page burns away from it. */
declare const effect: Effect<{
  /** Fire colour. The colour of the flames, the sparks and the burning edge. A hex colour, #ff7a1c as made. */
  fire?: string;
  /** Size. How big the rock is. 0.5 to 2, 1 as made. */
  size?: number;
  /** Tail. How long the fire behind it is. 2 to 16, 9 as made. */
  tail?: number;
  /** Glow. The bright air around the rock. 0 to 2.5, 1 as made. */
  glow?: number;
  /** Molten cracks. How bright the rock burns inside its cracks. 0 to 2, 1 as made. */
  molten?: number;
  /** Spin. How fast the rock turns as it falls. 0 to 3, 1 as made. */
  spin?: number;
  /** Comes from. The side it falls in from. far side as made. */
  side?: "far side" | "button side";
  /** Slant. How far it comes in sideways. 0 to 1.6, 1 as made. */
  slant?: number;
  /** Sparks. How many sparks fly up. 0 to 900, 460 as made. */
  sparks?: number;
  /** Reach of sparks. How far the sparks are thrown. 0.3 to 2, 1 as made. */
  throw?: number;
  /** Shock wave. How much your page bends as the blow runs through it. 0 to 2.5, 1 as made. */
  wave?: number;
  /** Flash. How bright the moment it hits is. 0 to 2, 1 as made. */
  flash?: number;
  /** Shake. How hard your page shakes. 0 to 2, 1 as made. */
  shake?: number;
  /** Scorch. How wide the page turns brown ahead of the fire. 0.3 to 2, 1 as made. */
  burn?: number;
  /** Glowing cracks. The cracks that light up just ahead of the fire. 0 to 2.5, 1 as made. */
  cracks?: number;
  /** Burning edge. How bright the edge of the fire is. 0 to 2, 1 as made. */
  edge?: number;
}>;
export default effect;
