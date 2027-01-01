import type { Effect } from "../index.js";

/** A pink bubble swells out of the button, wobbles, and pops. Night was inside it. */
declare const effect: Effect<{
  /** Gum. A hex colour, #ff6fae as made. */
  gum?: string;
  /** Size. 0.5 to 1.4, 1 as made. */
  size?: number;
  /** Wobble. 0 to 2.5, 1 as made. */
  wobble?: number;
  /** See-through. 0 to 1, 0.8 as made. */
  thin?: number;
  /** Stretch. 0 to 2, 1 as made. */
  strands?: number;
  /** Gloss. 0 to 2, 1 as made. */
  gloss?: number;
}>;
export default effect;
