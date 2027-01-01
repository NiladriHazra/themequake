import type { Effect } from "../index.js";

/** Dusk falls, fireflies come out, and each one lights up a little of the other theme. */
declare const effect: Effect<{
  /** Glow. A hex colour, #d8ff6a as made. */
  glow?: string;
  /** Fireflies. 6 to 24, 18 as made. */
  many?: number;
  /** Dusk. 0 to 1.4, 1 as made. */
  dusk?: number;
}>;
export default effect;
