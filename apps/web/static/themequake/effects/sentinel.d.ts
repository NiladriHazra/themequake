import type { Effect } from "../index.js";

/** A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the page lets go in heavy pieces. */
declare const effect: Effect<{
  /** Size. How big the shield is. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Size in the middle. How much it grows before the page breaks. 0.6 to 1.6, 1 as made. */
  middle?: number;
  /** Bounces. How many edges it hits, with a cut in your page each time. 1 to 6, 3 as made. */
  bounces?: number;
  /** Spin. How fast it spins as it flies. 0 to 3, 1 as made. */
  spin?: number;
  /** Trail of light. How long and bright the light behind it is. 0 to 2.5, 1 as made. */
  trail?: number;
  /** Cut colour. The colour of the hot cut and the light behind the shield. A hex colour, #ffc46b as made. */
  sparks?: string;
  /** Hot cut. How bright a fresh cut glows. 0 to 3, 1 as made. */
  glow?: number;
  /** Blast. How far the pieces are thrown. 0.2 to 2.5, 1 as made. */
  push?: number;
  /** Weight. How fast the pieces fall. 0.5 to 2, 1 as made. */
  fall?: number;
  /** Tumble. How much the pieces turn in the air. 0 to 2.5, 1 as made. */
  tumble?: number;
  /** Thickness. How thick each piece of your page is. 0.1 to 3, 1 as made. */
  thick?: number;
  /** Polish. How much light the pieces catch. 0 to 2.5, 1 as made. */
  polish?: number;
  /** Shadows. The shadows the pieces throw on your new page. 0 to 2.5, 1 as made. */
  shadow?: number;
  /** Ring of light. The ring that runs over your new page as the shield strikes. 0 to 3, 1 as made. */
  ring?: number;
  /** Shake. How hard your page shakes. 0 to 2, 1 as made. */
  shake?: number;
}>;
export default effect;
