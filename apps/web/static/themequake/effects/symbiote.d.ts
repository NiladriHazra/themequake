import type { Effect } from "../index.js";

/** Black goo runs over your page and clings to every word. Two eyes open in it, and look at you. */
declare const effect: Effect<{
  /** Goo. A hex colour, #07080c as made. */
  goo?: string;
  /** Eyes. A hex colour, #f4f6ff as made. */
  eyes?: string;
  /** Sheen. A hex colour, #8fb4e8 as made. */
  sheen?: string;
  /** Tendrils. 2 to 9, 5 as made. */
  tendrils?: number;
  /** Eye size. 0.5 to 1.5, 1 as made. */
  size?: number;
  /** Gloss. 0.2 to 2, 1 as made. */
  gloss?: number;
}>;
export default effect;
