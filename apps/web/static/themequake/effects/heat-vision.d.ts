import type { Effect } from "../index.js";

/** You look at the page. The page catches fire. */
declare const effect: Effect<{
  /** Beam colour. The colour of the two beams. A hex colour, #ff2a1c as made. */
  beam?: string;
  /** Width. How thick the beams are. 0.4 to 2.2, 1 as made. */
  width?: number;
  /** Eyes apart. How far apart the two beams start. 0 to 2.4, 1 as made. */
  eyes?: number;
  /** Shiver. How much the beams tremble along their length. 0 to 4, 1 as made. */
  shiver?: number;
  /** Sweeps. How often you look from side to side on the way down. 1.2 to 6, 3.2 as made. */
  loops?: number;
  /** How far across. How far to each side you look. 0.2 to 1.25, 1 as made. */
  sweep?: number;
  /** Ember colour. The colour of the burning edge and the sparks. A hex colour, #ff7a1a as made. */
  ember?: string;
  /** Spreads. How fast the fire eats outwards from the line. 0.4 to 2, 1 as made. */
  burn?: number;
  /** Glowing edge. How bright the burning edge is. 0 to 2, 1 as made. */
  edge?: number;
  /** Ragged edge. How uneven the edge of the fire is. 0 to 2.5, 1 as made. */
  rough?: number;
  /** Scorch. How wide the page goes brown and black beside the fire. 0.2 to 3, 1 as made. */
  char?: number;
  /** Sparks. The sparks that jump where the beams meet. 0 to 8, 1 as made. */
  sparks?: number;
  /** Smoke. How much smoke rises from the fire. 0 to 4, 1 as made. */
  smoke?: number;
  /** Heat haze. How much the hot air bends your page. 0 to 20, 1 as made. */
  haze?: number;
}>;
export default effect;
