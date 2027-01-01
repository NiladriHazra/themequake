import type { Effect } from "../index.js";

/** A storm hammer hits the glass and your page comes down in pieces. */
declare const effect: Effect<{
  /** Size. How big the hammer is next to your page. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Throw. How many times it turns over on its way in. 0 to 2.5, 1 as made. */
  spin?: number;
  /** Comes from. The side it is thrown from. right as made. */
  side?: "left" | "right";
  /** Pieces. How many pieces the page breaks into. 60 to 420, 240 as made. */
  pieces?: number;
  /** Force. How hard the blow throws the pieces outwards. 0.4 to 2, 1 as made. */
  force?: number;
  /** Gravity. How quickly the pieces drop out of the page. 0.2 to 2.5, 1 as made. */
  gravity?: number;
  /** Thickness. From a window pane to a block of ice. 0.2 to 4, 1 as made. */
  thick?: number;
  /** Splinters. The small bits that glitter around the blow. 0 to 900, 260 as made. */
  dust?: number;
  /** Edges. The colour light takes in the broken edges. A hex colour, #ccf5ff as made. */
  glass?: string;
  /** Crack pattern. Another number, another way to break. 1 to 99, 7 as made. */
  pattern?: number;
  /** Lightning. The colour of the bolts, the blow and the runes. A hex colour, #7cc4ff as made. */
  lightning?: string;
  /** Bolts. How many bolts reach for the hammer. 0 to 12, 5 as made. */
  bolts?: number;
  /** Clouds. How dark the page gets before the blow. 0 to 1.4, 1 as made. */
  storm?: number;
  /** Glow. How far bright light spreads. 0 to 2.5, 1 as made. */
  glow?: number;
  /** Shake. How much the blow rattles the view. 0 to 3, 1 as made. */
  shake?: number;
  /** Flash. How white the screen goes as it lands. 0 to 2, 1 as made. */
  flash?: number;
  /** Motion blur. How long the shutter stays open. 0 to 4, 1 as made. */
  blur?: number;
  /** Colour fringe. Red and blue pulled apart around the blow. 0 to 4, 1 as made. */
  fringe?: number;
}>;
export default effect;
