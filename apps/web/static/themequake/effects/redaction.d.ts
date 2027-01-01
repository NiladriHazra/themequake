import type { Effect } from "../index.js";

/** A bar strikes through line after line until the page is gone. Then the bars slide off the new one. */
declare const effect: Effect<{
  /** Match the page. 0 to 1, 1 as made. */
  match?: number;
  /** Bar. A hex colour, #0b0b0c as made. */
  bar?: string;
  /** Edge light. 0 to 1, 0.3 as made. */
  edge?: number;
}>;
export default effect;
