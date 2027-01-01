import type { Effect } from "../index.js";

/** The page curls over like the page of a book. Night is the next chapter. */
declare const effect: Effect<{
  /** First endpaper. A hex colour, #ff6b4a as made. */
  one?: string;
  /** Second endpaper. A hex colour, #ffc14d as made. */
  two?: string;
  /** Curl. 0.4 to 2, 1 as made. */
  curl?: number;
  /** Corner first. 0 to 1.6, 1 as made. */
  lean?: number;
  /** Pattern. 0 to 1, 0.7 as made. */
  pattern?: number;
}>;
export default effect;
