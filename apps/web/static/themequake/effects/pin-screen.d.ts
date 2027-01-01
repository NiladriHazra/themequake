import type { Effect } from "../index.js";

/** Thousands of metal pins push through the page, catch the light, and sink under the other one. */
declare const effect: Effect<{
  /** Metal. A hex colour, #ffffff as made. */
  metal?: string;
  /** Pin size. 0.6 to 2.5, 1 as made. */
  size?: number;
  /** Height. 0 to 2, 1 as made. */
  tall?: number;
  /** Wave. 0.2 to 2.5, 1 as made. */
  wave?: number;
  /** Page colour. 0 to 1, 0.8 as made. */
  tone?: number;
}>;
export default effect;
