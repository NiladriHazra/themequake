import type { Effect } from "../index.js";

/** A comb crosses the page, pulls it into marbled paper, and leaves the other theme behind it. */
declare const effect: Effect<{
  /** First colour. A hex colour, #e4572e as made. */
  one?: string;
  /** Second colour. A hex colour, #1f4e79 as made. */
  two?: string;
  /** Third colour. A hex colour, #e9c46a as made. */
  three?: string;
  /** How much paint. 0 to 1, 1 as made. */
  paint?: number;
  /** Strands. 0.4 to 2.5, 1 as made. */
  strands?: number;
  /** Fine veins. 0 to 3, 1 as made. */
  vein?: number;
  /** Wet sheen. 0 to 6, 1 as made. */
  gloss?: number;
  /** Gap between teeth. 0.4 to 2, 1 as made. */
  comb?: number;
  /** Length of strokes. 0.2 to 2, 1 as made. */
  pull?: number;
  /** Sway. 0 to 2.5, 1 as made. */
  swirl?: number;
  /** Crosses the page. 0 to 2.5, 1 as made. */
  late?: number;
}>;
export default effect;
