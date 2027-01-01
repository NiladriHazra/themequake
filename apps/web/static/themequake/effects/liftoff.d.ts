import type { Effect } from "../index.js";

/** A rocket climbs through the page, and its painted smoke clears on the other theme. */
declare const effect: Effect<{
  /** Plume. A hex colour, #d273e6 as made. */
  plume?: string;
  /** Fire. A hex colour, #ff8a3c as made. */
  fire?: string;
  /** Brush. 0 to 2, 1 as made. */
  brush?: number;
  /** Smoke. 0.6 to 1.6, 1 as made. */
  smoke?: number;
}>;
export default effect;
