import type { Effect } from "../index.js";

/** An old television goes off and comes back. The picture falls to a line, a spot, an afterglow, then warms up, rolls once and catches. */
declare const effect: Effect<{
  /** Glow colour. The colour of the beam, the spot and the static. A hex colour, #d6e6ff as made. */
  glow?: string;
  /** Bulge. How round the glass is. 0 to 2, 1 as made. */
  curve?: number;
  /** Frame. How much of the black frame around the glass you see. 0 to 2.5, 1 as made. */
  bezel?: number;
  /** Window reflection. The window of the room, mirrored in the dark glass. 0 to 4, 1 as made. */
  window?: number;
  /** Scan lines. The fine lines and dots of an old screen. 0 to 2, 1 as made. */
  lines?: number;
  /** Colour drift. Red, green and blue that do not quite meet. 0 to 4, 1 as made. */
  drift?: number;
  /** Static. The noise before the picture catches. 0 to 4, 1 as made. */
  snow?: number;
  /** Picture rolls. How often the picture rolls past before it holds. 0 to 2, 1 as made. */
  roll?: number;
  /** Brightness of the line. How hard the picture burns as it falls into a line. 0 to 2.5, 1 as made. */
  burn?: number;
  /** Last spot. The dot that stays in the middle after the picture is gone. 0 to 3, 1 as made. */
  spot?: number;
  /** Afterglow. How long the old page stays on the glass, green and fading. 0 to 3, 1 as made. */
  ghost?: number;
}>;
export default effect;
