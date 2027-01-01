import type { Effect } from "../index.js";

/** A storm hammer hits the glass and your page comes down in pieces. */
declare const effect: Effect<{
  /** Size. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Spins. 0 to 2.5, 1 as made. */
  spin?: number;
  /** Comes from. undefined to undefined, right as made. */
  side?: number;
  /** Pieces. 60 to 600, 360 as made. */
  pieces?: number;
  /** Scatter. 0.4 to 2, 1 as made. */
  force?: number;
  /** Gravity. 0.2 to 2.5, 1 as made. */
  gravity?: number;
  /** Thickness. 0.2 to 4, 1 as made. */
  thick?: number;
  /** Glitter. 0 to 900, 260 as made. */
  dust?: number;
  /** Edge colour. A hex colour, #ccf5ff as made. */
  glass?: string;
  /** Crack layout. 1 to 99, 7 as made. */
  pattern?: number;
  /** Lightning colour. A hex colour, #7cc4ff as made. */
  lightning?: string;
  /** Bolts. 0 to 12, 5 as made. */
  bolts?: number;
  /** Darkness. 0 to 1.4, 1 as made. */
  storm?: number;
  /** Glow. 0 to 2.5, 1 as made. */
  glow?: number;
  /** Shake. 0 to 3, 1 as made. */
  shake?: number;
  /** Flash. 0 to 2, 1 as made. */
  flash?: number;
  /** Motion blur. 0 to 4, 1 as made. */
  blur?: number;
  /** Colour split. 0 to 4, 1 as made. */
  fringe?: number;
}>;
export default effect;
