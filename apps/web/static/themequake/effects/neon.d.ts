import type { Effect } from "../index.js";

/** The outlines of the page light up as neon tubes, flicker once and hold. */
declare const effect: Effect<{
  /** First colour. The colour of one half of the tubes. A hex colour, #ff3d81 as made. */
  tube?: string;
  /** Second colour. The colour of the other half. Make both the same for a one-colour sign. A hex colour, #31d7ff as made. */
  second?: string;
  /** Thickness. How thick the glass tubes are. 0.5 to 3.5, 1 as made. */
  thick?: number;
  /** Colour changes. How often one colour gives way to the other across the page. 0.3 to 5, 1 as made. */
  bands?: number;
  /** Colour blend. Whether the two colours meet sharply or melt together. 0.02 to 1.4, 0.35 as made. */
  blend?: number;
  /** Glow. How bright the tubes shine around themselves. 0.2 to 2, 1 as made. */
  glow?: number;
  /** Light on the wall. How much coloured light falls on the wall behind. 0 to 12, 1 as made. */
  room?: number;
  /** See the page. How much of your page you still see behind the tubes. 0 to 5, 1 as made. */
  wall?: number;
  /** Flicker. How hard it stutters, once, before it holds. 0 to 1, 0.6 as made. */
  flicker?: number;
  /** Spark. The bright edge that runs along as the tubes catch. 0 to 4, 1 as made. */
  strike?: number;
  /** Spreads. Whether all tubes light at once or one after another from the button. 0 to 0.32, 0.26 as made. */
  spread?: number;
  /** Buzz. A nervous shimmer while it is on, like an old sign. 0 to 1, 0 as made. */
  buzz?: number;
}>;
export default effect;
