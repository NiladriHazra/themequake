import type { Effect } from "../index.js";

/** A drop of glass where the sun and the moon meet, then it floods. */
declare const effect: Effect<{
  /** Size. How big the drop of glass is. 0.5 to 1.6, 1 as made. */
  big?: number;
  /** Wobble. How much the drop trembles. 0 to 2.5, 1 as made. */
  wobble?: number;
  /** Bends the page. How strongly the glass bends what is behind it. 0.2 to 2, 1 as made. */
  bend?: number;
  /** Colour split. The rainbow at the edge of the glass. 0 to 5, 1 as made. */
  split?: number;
  /** Shine. The window and the bright edge on the glass. 0 to 2, 1 as made. */
  shine?: number;
  /** Dark inside. How dark it is inside the drop, behind the sun and the moon. 0 to 1.05, 1 as made. */
  dusk?: number;
  /** Shadow. The shadow the drop throws on your page. 0 to 2, 1 as made. */
  shade?: number;
  /** Sun colour. The colour of the sun and its light. A hex colour, #ff9a3c as made. */
  sun?: string;
  /** Boiling sun. How rough the surface of the sun looks. 0 to 2.5, 1 as made. */
  boil?: number;
  /** Moon colour. The colour of the moon. A hex colour, #ffffff as made. */
  moon?: string;
  /** Corona. How bright the light around the moon is. 0 to 2, 1 as made. */
  corona?: number;
  /** Rays. The uneven streaks in that light. 0 to 2.5, 1 as made. */
  rays?: number;
  /** Diamond ring. The last point of sun that flares at the edge of the moon. 0 to 4, 1 as made. */
  bead?: number;
  /** Burst. The light that runs out as the drop floods your page. 0 to 2.5, 1 as made. */
  burst?: number;
}>;
export default effect;
