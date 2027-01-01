import type { Effect } from "../index.js";

/** A rose window leads itself over the page, its panes light up one by one, and then clear one by one. */
declare const effect: Effect<{
  /** First glass. The colour of one part of the panes. A hex colour, #c2183c as made. */
  one?: string;
  /** Second glass. The colour of the panes beside those. A hex colour, #1450b8 as made. */
  two?: string;
  /** Third glass. The colour of the middle and half of the round panes. A hex colour, #ffb52e as made. */
  three?: string;
  /** Pale glass. The colour of the other round panes. A hex colour, #f5e6c7 as made. */
  pale?: string;
  /** Strength. How strongly the glass colours your page. 0.2 to 1, 1 as made. */
  deep?: number;
  /** Pane size. How big the panes are. 0.5 to 2, 1 as made. */
  size?: number;
  /** Round panes. How big the circles inside the panes are. 0 to 1.3, 1 as made. */
  disc?: number;
  /** Lead width. How thick the metal between the panes is. 0.5 to 2, 1 as made. */
  lead?: number;
  /** Lead colour. The colour of that metal. A hex colour, #2b2d30 as made. */
  metal?: string;
  /** Frosted. How blurred your page is behind the glass. 0 to 2.2, 1 as made. */
  frost?: number;
  /** Streaks. The lighter and darker lines in the glass. 0 to 3, 1 as made. */
  streak?: number;
  /** Dark edges. How much each pane darkens towards the lead. 0 to 2, 1 as made. */
  edge?: number;
  /** Sunlight. How strongly the sun shines through one side. 0 to 2.5, 1 as made. */
  sun?: number;
  /** Lighting up. How brightly each pane flares when it gets its colour. 0 to 3, 1 as made. */
  flash?: number;
}>;
export default effect;
