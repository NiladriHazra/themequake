import type { Effect } from "../index.js";

/** A lens lands on the page and its blades open. What it sees is the other theme. */
declare const effect: Effect<{
  /** Metal. The colour of the blades and the ring. A hex colour, #3a3d44 as made. */
  metal?: string;
  /** Number of blades. How many blades close the hole. 5 to 12, 9 as made. */
  blades?: number;
  /** Turn. How far the blades turn as they open. 0 to 2, 1 as made. */
  turn?: number;
  /** Shine. How bright the light on the metal is. 0 to 2, 1 as made. */
  shine?: number;
  /** Bright edges. The thin line of light along each blade. 0 to 3, 1 as made. */
  edge?: number;
  /** Brushed metal. The fine scratches in the blades. 0 to 5, 1 as made. */
  grain?: number;
  /** Lens size. How much metal there is around the hole. 0.5 to 1.5, 1 as made. */
  wide?: number;
  /** Outer ring. How thick the ring around the blades is. 0 to 3, 1 as made. */
  barrel?: number;
  /** Shadow. The shadow the lens throws on your page. 0 to 1.8, 1 as made. */
  shade?: number;
}>;
export default effect;
