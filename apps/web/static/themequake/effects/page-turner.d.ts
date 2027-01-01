import type { Effect } from "../index.js";

/** The page curls over like the page of a book. Night is the next chapter. */
declare const effect: Effect<{
  /** Spare sheets. 0 to 2, 1 as made. */
  sheets?: number;
  /** First sheet. A hex colour, #d9cfbd as made. */
  one?: string;
  /** Second sheet. A hex colour, #a89c88 as made. */
  two?: string;
  /** Print. 0 to 1, 0 as made. */
  pattern?: number;
  /** Grain. 0.4 to 2.5, 1 as made. */
  grain?: number;
  /** See-through. 0 to 0.6, 0.16 as made. */
  through?: number;
  /** Turns from. undefined to undefined, right as made. */
  side?: number;
  /** Curl. 0.4 to 2, 1 as made. */
  curl?: number;
  /** Corner first. 0 to 1.6, 1 as made. */
  lean?: number;
  /** One by one. 0 to 1, 1 as made. */
  gap?: number;
  /** Shadow. 0 to 2, 1 as made. */
  shade?: number;
  /** Shine. 0 to 4, 1 as made. */
  gloss?: number;
}>;
export default effect;
