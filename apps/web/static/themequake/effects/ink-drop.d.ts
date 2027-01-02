import type { Effect } from "../index.js";

/** Ink sinks through the page in curling plumes, and the other theme is there when it thins. */
declare const effect: Effect<{
  /** Ink. A hex colour, #1c2fa8 as made. */
  ink?: string;
  /** Light in it. A hex colour, #9a6bff as made. */
  tone?: string;
  /** Curl. 0.2 to 1.6, 1 as made. */
  curl?: number;
  /** Plume width. 0.6 to 1.8, 1 as made. */
  wide?: number;
  /** Thickness. 0.4 to 1.6, 1 as made. */
  dense?: number;
}>;
export default effect;
