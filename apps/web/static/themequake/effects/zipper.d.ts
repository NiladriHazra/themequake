import type { Effect } from "../index.js";

/** A zip runs down the middle of the page and it falls open on the other theme. */
declare const effect: Effect<{
  /** Metal. The colour of the teeth and the slider. A hex colour, #d9b25f as made. */
  metal?: string;
  /** Teeth. How fine the teeth are. 0.6 to 1.8, 1 as made. */
  teeth?: number;
  /** Polish. How much the metal shines. 0 to 2.5, 1 as made. */
  shine?: number;
  /** Slider size. How big the slider and its tab are. 0.6 to 1.8, 1 as made. */
  size?: number;
  /** Swinging tab. How much the tab swings on its way down. 0 to 4, 1 as made. */
  swing?: number;
  /** Position. Where on your page the zip runs. -0.8 to 0.8, 0 as made. */
  place?: number;
  /** Opening. How far the two sides stand apart behind the slider. 0.3 to 2, 1 as made. */
  wide?: number;
  /** Folds. How deeply the cloth gathers along the zip. 0 to 4, 1 as made. */
  folds?: number;
  /** Tape width. How wide the dark band along the teeth is. 0 to 3, 1 as made. */
  tape?: number;
  /** Shadow. The shade the cloth throws on the page underneath. 0 to 2, 1 as made. */
  lining?: number;
}>;
export default effect;
