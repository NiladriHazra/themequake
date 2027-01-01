import type { Effect } from "../index.js";

/** One thin line of light crosses the page, and the theme has changed behind it. */
declare const effect: Effect<{
  /** Colour. The colour of the light. A hex colour, #ffb27a as made. */
  light?: string;
  /** White centre. How white the middle of the line burns. 0 to 1.8, 1 as made. */
  hot?: number;
  /** Thickness. How thick the line is. 0.5 to 6, 1 as made. */
  thick?: number;
  /** Lean. Tilts the line as it crosses. -0.6 to 0.6, 0.12 as made. */
  lean?: number;
  /** Wave. Lets the line ripple like a string. 0 to 3, 0 as made. */
  wave?: number;
  /** Fades with distance. How much the line dims away from your button. 0 to 2, 1 as made. */
  fade?: number;
  /** Brightness. How much light spills onto your page. 0 to 2.5, 1 as made. */
  glow?: number;
  /** Trail. How far the light lingers behind the line. 0 to 5, 1 as made. */
  trail?: number;
  /** Colour ahead. How strongly the old page is tinted just before the line arrives. 0 to 1.8, 1 as made. */
  shade?: number;
  /** Heat. How much your page bends next to the line, like air over a hot wire. 0 to 5, 1 as made. */
  warp?: number;
}>;
export default effect;
