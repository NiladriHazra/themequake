import type { Effect } from "../index.js";

/** A laser meets a glass prism. The rainbow sweeps round once and repaints the page. */
declare const effect: Effect<{
  /** Beam. 0.3 to 2.5, 1 as made. */
  beam?: number;
  /** Spread. 0.15 to 1.6, 0.6 as made. */
  fan?: number;
  /** Prism. 0.5 to 2, 1 as made. */
  size?: number;
  /** Tumble. 0 to 3, 1 as made. */
  turn?: number;
}>;
export default effect;
