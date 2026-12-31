import type { Effect } from "../index.js";

/** A little yellow coupe drifts across the page, and night pours out of the tyre smoke. */
declare const effect: Effect<{
  /** Headlights. A hex colour, #ffe9b8 as made. */
  lamps?: string;
  /** Car. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Drift. 0 to 1.6, 0.8 as made. */
  drift?: number;
  /** Smoke. 0 to 1.5, 1 as made. */
  smoke?: number;
  /** Corner. 0.3 to 1.5, 1 as made. */
  loop?: number;
}>;
export default effect;
