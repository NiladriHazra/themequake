import type { Effect } from "../index.js";

/** Blocks turn, drop and lock. Every row you fill flashes, clears and leaves the other page behind. */
declare const effect: Effect<{
  /** First colour. A hex colour, #ff5d73 as made. */
  a?: string;
  /** Second colour. A hex colour, #ffc43d as made. */
  b?: string;
  /** Third colour. A hex colour, #3ddc97 as made. */
  c?: string;
  /** Fourth colour. A hex colour, #5b7cff as made. */
  d?: string;
  /** Block size. 0.6 to 1.8, 1 as made. */
  size?: number;
  /** Shine. 0 to 2, 1 as made. */
  shine?: number;
}>;
export default effect;
