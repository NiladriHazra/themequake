import type { Effect } from "../index.js";

/** The page becomes a city at dusk, and its windows light up one by one. */
declare const effect: Effect<{
  /** Sky. A hex colour, #ff8a5b as made. */
  sky?: string;
  /** Night. A hex colour, #141a3c as made. */
  night?: string;
  /** Windows. A hex colour, #ffd58a as made. */
  lamp?: string;
  /** Height. 0.5 to 1.5, 1 as made. */
  tall?: number;
}>;
export default effect;
