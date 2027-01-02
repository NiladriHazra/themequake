import type { Effect } from "../index.js";

/** A comb crosses the page, pulls it into marbled paper, and leaves the other theme behind it. */
declare const effect: Effect<{
  /** First colour. One of the three paints on the water. A hex colour, #e4572e as made. */
  one?: string;
  /** Second colour. One of the three paints on the water. A hex colour, #1f4e79 as made. */
  two?: string;
  /** Third colour. One of the three paints on the water. A hex colour, #e9c46a as made. */
  three?: string;
  /** How much paint. How thick the paint lies between your two pages. 0 to 1, 1 as made. */
  paint?: number;
  /** Strands. How many bands of paint cross the page. 0.4 to 2.5, 1 as made. */
  strands?: number;
  /** Fine veins. The thin light and dark lines inside the paint. 0 to 3, 1 as made. */
  vein?: number;
  /** Wet sheen. How much the wet surface shines. 0 to 6, 1 as made. */
  gloss?: number;
  /** Gap between teeth. How far apart the teeth of the comb are. 0.4 to 2, 1 as made. */
  comb?: number;
  /** Length of strokes. How far the comb drags the paint and your page. 0.2 to 2, 1 as made. */
  pull?: number;
  /** Sway. How much the strokes wander from side to side. 0 to 2.5, 1 as made. */
  swirl?: number;
  /** Crosses the page. Whether the comb moves across, or stirs everywhere at once. 0 to 2.5, 1 as made. */
  late?: number;
}>;
export default effect;
