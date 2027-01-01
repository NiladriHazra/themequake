import type { Effect } from "../index.js";

/** A lens lands on the page and its blades open. What it sees is the other theme. */
declare const effect: Effect<{
  /** Blades. A hex colour, #3a3d44 as made. */
  metal?: string;
  /** Number of blades. 5 to 12, 9 as made. */
  blades?: number;
  /** Turn. 0 to 2, 1 as made. */
  turn?: number;
  /** Lens. 0.5 to 1.5, 1 as made. */
  wide?: number;
  /** Shine. 0 to 2, 1 as made. */
  shine?: number;
}>;
export default effect;
