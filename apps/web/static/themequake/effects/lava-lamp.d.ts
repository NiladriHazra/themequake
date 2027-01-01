import type { Effect } from "../index.js";

/** Warm blobs float up through the page, run together, and leave the other theme. */
declare const effect: Effect<{
  /** Wax. A hex colour, #ff5a3c as made. */
  wax?: string;
  /** Lamp. A hex colour, #ffb04a as made. */
  lamp?: string;
  /** Blobs. 0.6 to 1.5, 1 as made. */
  size?: number;
}>;
export default effect;
