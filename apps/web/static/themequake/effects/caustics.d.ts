import type { Effect } from "../index.js";

/** A sheet of clear water runs out from the button with the other theme under it, and the light plays in it until it settles. */
declare const effect: Effect<{
  /** Brightness. How bright the net of sunlight in the water is. 0 to 2, 1 as made. */
  light?: number;
  /** Size of the net. How big the loops of light are. 0.4 to 2.5, 1 as made. */
  size?: number;
  /** Dancing. How fast the light moves. 0 to 3, 1 as made. */
  fast?: number;
  /** How long it stays. How far behind the edge the light keeps playing. 0.2 to 4, 1 as made. */
  reach?: number;
  /** Colour. The colour of the water. A hex colour, #3fc7e6 as made. */
  water?: string;
  /** Depth. How much the water colours and bends your page. 0.3 to 2, 1 as made. */
  depth?: number;
  /** Raised edge. How high the front of the water stands up. 0 to 3, 1 as made. */
  edge?: number;
  /** Uneven edge. How much the water runs ahead in some places. 0 to 1.8, 1 as made. */
  ragged?: number;
  /** Glint. The sky that shines on the front of the water. 0 to 2.5, 1 as made. */
  glint?: number;
  /** Shadow. The shade just ahead of the water. 0 to 4, 1 as made. */
  shade?: number;
}>;
export default effect;
