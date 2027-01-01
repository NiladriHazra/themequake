import type { Effect } from "../index.js";

/** Your page was blocks all along. Rows clear, the rest falls and locks, and every word stays where it was. */
declare const effect: Effect<{
  /** First colour. A hex colour, #dd6b4d as made. */
  a?: string;
  /** Second colour. A hex colour, #e6b655 as made. */
  b?: string;
  /** Third colour. A hex colour, #79ab94 as made. */
  c?: string;
  /** Fourth colour. A hex colour, #7a93c4 as made. */
  d?: string;
  /** Block size. 0.6 to 1.8, 1 as made. */
  size?: number;
  /** Colour. 0 to 1, 1 as made. */
  tint?: number;
  /** Shine. 0 to 2, 0.8 as made. */
  shine?: number;
}>;
export default effect;
