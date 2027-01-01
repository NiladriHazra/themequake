import type { Effect } from "../index.js";

/** A wave slides up the page like a beach and leaves the new theme wet behind it. */
declare const effect: Effect<{
  /** Water. A hex colour, #1f8f9c as made. */
  sea?: string;
  /** Foam. 0 to 2, 1 as made. */
  foam?: number;
  /** Swell. 0.3 to 2, 1 as made. */
  swell?: number;
}>;
export default effect;
