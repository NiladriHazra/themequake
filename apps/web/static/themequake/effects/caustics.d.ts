import type { Effect } from "../index.js";

/** Clear water covers the page, light ripples across it, and it drains to the other theme. */
declare const effect: Effect<{
  /** Water. A hex colour, #3fc7e6 as made. */
  water?: string;
  /** Light. 0 to 2, 1 as made. */
  light?: number;
  /** Depth. 0.3 to 2, 1 as made. */
  depth?: number;
}>;
export default effect;
