import type { Effect } from "../index.js";

/** Points of the page light up, lines join them, and the sky fills in around them. */
declare const effect: Effect<{
  /** Sky. A hex colour, #0c1a3f as made. */
  sky?: string;
  /** Lines. A hex colour, #cfe0ff as made. */
  line?: string;
  /** Stars. A hex colour, #ffe6a8 as made. */
  gold?: string;
  /** Scale. 0.6 to 1.8, 1 as made. */
  size?: number;
}>;
export default effect;
