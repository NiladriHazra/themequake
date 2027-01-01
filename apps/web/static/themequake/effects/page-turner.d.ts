import type { Effect } from "../index.js";

/** The page curls over like the page of a book. Night is the next chapter. */
declare const effect: Effect<{
  /** Coloured sheets. How many coloured sheets lie between your two pages. 0 to 2, 2 as made. */
  sheets?: number;
  /** First sheet. The colour of the sheet right behind your page. A hex colour, #ff6b4a as made. */
  one?: string;
  /** Second sheet. The colour of the sheet behind that one. A hex colour, #ffc14d as made. */
  two?: string;
  /** Print. How strongly the coloured sheets are printed with dots and stripes. 0 to 1, 0.7 as made. */
  pattern?: number;
  /** Print size. How big the dots and stripes are. 0.4 to 2.5, 1 as made. */
  grain?: number;
  /** See-through. How much of your page shows through from the back of the paper. 0 to 0.6, 0.1 as made. */
  through?: number;
  /** Turns from. The side the page is picked up from. right as made. */
  side?: "left" | "right";
  /** Curl. How wide the paper rolls as it turns. 0.4 to 2, 1 as made. */
  curl?: number;
  /** Corner first. How far the bottom corner runs ahead of the rest. 0 to 1.6, 1 as made. */
  lean?: number;
  /** One by one. Whether the sheets turn together or follow each other. 0 to 1, 1 as made. */
  gap?: number;
  /** Shadow. How dark the shadow under the paper is. 0 to 2, 1 as made. */
  shade?: number;
  /** Shine. The bright line along the top of the roll. 0 to 4, 1 as made. */
  gloss?: number;
}>;
export default effect;
