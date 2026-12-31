import type { Effect } from "../index.js";

/** It pours out of the button, grows a face, and eats the page. */
declare const effect: Effect<{
  /** Goo. A hex colour, #07080c as made. */
  goo?: string;
  /** Sheen. A hex colour, #8fb4e8 as made. */
  sheen?: string;
  /** Tendrils. 2 to 9, 5 as made. */
  tendrils?: number;
  /** Teeth. 5 to 16, 9 as made. */
  teeth?: number;
  /** Gloss. 0.2 to 2, 1 as made. */
  gloss?: number;
}>;
export default effect;
