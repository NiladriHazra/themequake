import type { Effect } from "../index.js";

/** The page was only ever a jacket. Night is what it had on underneath. */
declare const effect: Effect<{
  /** Metal. The colour of the teeth and the slider. A hex colour, #c9a45c as made. */
  metal?: string;
  /** Teeth. How fine the teeth are. 0.5 to 1.6, 0.9 as made. */
  teeth?: number;
  /** Polish. How much the metal shines. 0 to 2, 1 as made. */
  shine?: number;
  /** Swinging tab. How much the tab swings on the slider. 0 to 2.5, 1 as made. */
  swing?: number;
  /** Tape. The colour of the cloth band along the teeth. A hex colour, #8e1f1c as made. */
  tape?: string;
  /** Tape width. How wide that band is. 0.4 to 3, 1 as made. */
  band?: number;
  /** Slack. How loosely the cloth hangs and folds. 0 to 2, 1 as made. */
  give?: number;
  /** Opening. How far the two sides stand apart behind the slider. 0.5 to 2, 1 as made. */
  wide?: number;
  /** Shadow. The shade the cloth throws on the page underneath. 0 to 1.8, 1 as made. */
  shade?: number;
  /** Snag. How hard the slider catches, once, on its way down. 0 to 3, 1 as made. */
  snag?: number;
}>;
export default effect;
