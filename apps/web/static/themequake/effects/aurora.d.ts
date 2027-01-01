import type { Effect } from "../index.js";

/** Curtains of green and violet light move down the page and leave the other theme behind them. */
declare const effect: Effect<{
  /** Lower edge. A hex colour, #3dffa2 as made. */
  low?: string;
  /** Middle. A hex colour, #2fb8ff as made. */
  mid?: string;
  /** Upper edge. A hex colour, #a04bff as made. */
  top?: string;
  /** Rays. 0.4 to 2, 1 as made. */
  rays?: number;
  /** Height. 0.5 to 2, 1 as made. */
  tall?: number;
  /** Glow. 0.3 to 2, 1 as made. */
  glow?: number;
}>;
export default effect;
