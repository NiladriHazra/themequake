import type { Effect } from "../index.js";

/** A storm hammer hits the glass and your page comes down in pieces. */
declare const effect: Effect<{
  /** Size. How big the hammer is next to your page. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Spins. How many times the hammer turns over in the air before it lands. 0 to 2.5, 1 as made. */
  spin?: number;
  /** Comes from. The side the hammer is thrown from. right as made. */
  side?: "left" | "right";
  /** Pieces. How many pieces the page breaks into. 60 to 600, 360 as made. */
  pieces?: number;
  /** Scatter. How far the hit throws the pieces apart. 0.4 to 2, 1 as made. */
  force?: number;
  /** Gravity. How fast the pieces fall off the page. 0.2 to 2.5, 1 as made. */
  gravity?: number;
  /** Thickness. How thick the glass is. You see it on the broken sides. 0.2 to 4, 1 as made. */
  thick?: number;
  /** See-through. How far you can look through a piece once it has come loose. 0 to 1, 0.85 as made. */
  clear?: number;
  /** Glitter. Tiny crumbs of glass that sparkle around the hit. 0 to 900, 260 as made. */
  dust?: number;
  /** Edge colour. The colour of the light inside the broken edges. A hex colour, #ccf5ff as made. */
  glass?: string;
  /** Crack layout. Where the cracks run. Shuffle until you like how it breaks. 1 to 99, 7 as made. */
  pattern?: number;
  /** Lightning colour. The colour of the lightning, the hit and the signs on the hammer. A hex colour, #7cc4ff as made. */
  lightning?: string;
  /** Bolts. How many bolts strike the hammer on its way in. 0 to 12, 5 as made. */
  bolts?: number;
  /** Darkness. How dark the page gets before the hit. 0 to 1.4, 1 as made. */
  storm?: number;
  /** Glow. How far bright light spreads. 0 to 2.5, 1 as made. */
  glow?: number;
  /** Shake. How much the whole page jolts when it is hit. 0 to 3, 1 as made. */
  shake?: number;
  /** Flash. How white the page goes at the moment of the hit. 0 to 2, 1 as made. */
  flash?: number;
  /** Motion blur. How much fast pieces smear as they fly. 0 to 4, 1 as made. */
  blur?: number;
  /** Colour split. Red and blue come apart around the hit, like a cheap lens. 0 to 4, 1 as made. */
  fringe?: number;
}>;
export default effect;
