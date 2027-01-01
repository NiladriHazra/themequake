import type { Effect } from "../index.js";

/** Sheets of cut paper rise like a map, and the top one is the other theme. */
declare const effect: Effect<{
  /** Lowest sheet. The colour at the bottom. The sheets in between blend from one to the other. A hex colour, #123f5c as made. */
  low?: string;
  /** Highest sheet. The colour just under your new page. A hex colour, #f4b26b as made. */
  high?: string;
  /** Sheets. How many sheets are stacked up, with your new page on top. 3 to 12, 7 as made. */
  sheets?: number;
  /** Paper grain. How rough the card looks up close. 0 to 5, 1 as made. */
  grain?: number;
  /** Hills. How far the edges wander from a plain circle. 0.2 to 1.8, 1 as made. */
  wild?: number;
  /** Detail. A few big hills, or many small ones. 0.5 to 2.5, 1 as made. */
  fine?: number;
  /** Steepness. How much of each sheet shows before the next one starts. 0.05 to 0.16, 0.105 as made. */
  step?: number;
  /** Map. Where the land comes from. Shuffle until you like the shapes. 0 to 40, 0 as made. */
  place?: number;
  /** Light from. Turns the lamp around the paper, so the shadows fall another way. -90 to 90, 0 as made. */
  sun?: number;
  /** Shadows. How dark the shadow under each sheet is. 0 to 1.8, 1 as made. */
  shade?: number;
  /** Cut edge. How much light catches the edge of each sheet. 0 to 3, 1 as made. */
  edge?: number;
}>;
export default effect;
