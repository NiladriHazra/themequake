import type { Effect } from "../index.js";

/** Clouds close over the page, and one flash of lightning shows the other theme. */
declare const effect: Effect<{
  /** Cloud. A hex colour, #5d6a86 as made. */
  cloud?: string;
  /** Lightning. A hex colour, #cfd8ff as made. */
  bolt?: string;
  /** Storm. 0.3 to 1.6, 1 as made. */
  storm?: number;
}>;
export default effect;
