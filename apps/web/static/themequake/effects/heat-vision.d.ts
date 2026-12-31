import type { Effect } from "../index.js";

/** You look at the page. The page catches fire. */
declare const effect: Effect<{
  /** Beam. A hex colour, #ff2a1c as made. */
  beam?: string;
  /** Ember. A hex colour, #ff7a1a as made. */
  ember?: string;
  /** Width. 0.4 to 2.2, 1 as made. */
  width?: number;
  /** Burn. 0.4 to 2, 1 as made. */
  burn?: number;
  /** Haze. 0 to 2, 1 as made. */
  haze?: number;
}>;
export default effect;
