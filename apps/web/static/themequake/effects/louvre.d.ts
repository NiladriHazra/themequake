import type { Effect } from "../index.js";

/** Thick slats turn in one wave, with the other theme on their backs and light running over their edges. */
declare const effect: Effect<{
  /** How many. How many slats your page is cut into. 0.4 to 2.5, 1 as made. */
  slats?: number;
  /** Thickness. How thick the board of each slat is. 0.04 to 0.3, 0.13 as made. */
  thick?: number;
  /** Cut edge. The colour of the board you see at the side of each slat. A hex colour, #ccc7bf as made. */
  board?: string;
  /** Depth. How strongly a slat seems to swing towards you and away. 0.2 to 2.5, 1 as made. */
  deep?: number;
  /** Wave. Whether the slats turn together or one after another. 0 to 2, 0.9 as made. */
  wave?: number;
  /** Turns. Once shows the new page straight away. Spinning goes round one more time first. once as made. */
  turns?: "once" | "spin";
  /** Starts at. The side where the first slat turns. button as made. */
  from?: "button" | "far side";
  /** Shading. How much darker a slat gets as it turns away from the light. 0 to 2, 1 as made. */
  shade?: number;
  /** Sheen. The flash of light that crosses a slat as it swings. 0 to 2.5, 1 as made. */
  shine?: number;
  /** Bright corners. The thin line of light along the corners of each slat. 0 to 3, 1 as made. */
  rim?: number;
}>;
export default effect;
