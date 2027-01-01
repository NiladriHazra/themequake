import type { Effect } from "../index.js";

/** A front of glowing gas crosses the page. It loosens into dust on one side and gathers as the other theme on the far side. */
declare const effect: Effect<{
  /** Gas. A hex colour, #ff4f8b as made. */
  one?: string;
  /** Second gas. A hex colour, #3f7bff as made. */
  two?: string;
  /** Drift. 0.3 to 2, 1 as made. */
  drift?: number;
  /** Width. 0.25 to 0.9, 0.5 as made. */
  band?: number;
  /** Stars. 0 to 2, 1 as made. */
  stars?: number;
}>;
export default effect;
