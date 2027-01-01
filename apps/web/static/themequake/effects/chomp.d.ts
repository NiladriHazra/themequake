import type { Effect } from "../index.js";

/** A hungry little circle eats the page lane by lane, with company close behind. */
declare const effect: Effect<{
  /** Chomper. A hex colour, #ffcf2e as made. */
  face?: string;
  /** Moon. A hex colour, #b9b4ff as made. */
  moon?: string;
  /** Lanes. 2 to 6, 3 as made. */
  lanes?: number;
  /** Bite. 0.3 to 1.5, 1 as made. */
  bite?: number;
  /** Dots. 0 to 2, 1 as made. */
  dots?: number;
  /** Company. 0 to 1, 1 as made. */
  pal?: number;
}>;
export default effect;
