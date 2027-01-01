import type { Effect } from "../index.js";

/** The letters swell, and inked bands of colour pour out of them until the page is a poster. */
declare const effect: Effect<{
  /** Colour. The colour the letters swell up in. A hex colour, #f0441c as made. */
  letters?: string;
  /** Swelling. How fat the letters get. 0.2 to 1.6, 1 as made. */
  fat?: number;
  /** Wobble. How much the letters shake like jelly. 0 to 2.5, 1 as made. */
  jelly?: number;
  /** Width. How wide each band of colour is. 0.5 to 2.2, 1 as made. */
  band?: number;
  /** Running out. How fast the bands stream away from the letters. 0 to 2.5, 1 as made. */
  run?: number;
  /** How wet. How much the paint runs before it dries. 0 to 1.8, 1 as made. */
  flow?: number;
  /** Colour shift. Turns all the band colours round the colour wheel together. -150 to 150, 0 as made. */
  hue?: number;
  /** Colour strength. How strong the band colours are. 0 to 1.4, 1 as made. */
  vivid?: number;
  /** Ink. The dark colour of the lines and outlines. A hex colour, #1e1412 as made. */
  ink?: string;
  /** Outline. How thick the dark edge round the letters is. 0 to 2.5, 1 as made. */
  rim?: number;
  /** Lines. How thick the lines between the bands are. 0 to 3, 1 as made. */
  pen?: number;
  /** Worn print. How patchy the ink is, like an old poster. 0 to 4, 1 as made. */
  worn?: number;
  /** Poster pictures. How far your pictures take on the poster's colours. 0 to 1, 1 as made. */
  duo?: number;
}>;
export default effect;
