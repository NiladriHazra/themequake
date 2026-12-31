import type { Effect } from "../index.js";

/** The page was only ever a jacket. Night is what it had on underneath. */
declare const effect: Effect<{
  /** Metal. A hex colour, #c9a45c as made. */
  metal?: string;
  /** Tape. A hex colour, #8e1f1c as made. */
  tape?: string;
  /** Teeth. 0.5 to 1.6, 0.9 as made. */
  teeth?: number;
  /** Opening. 0.5 to 2, 1 as made. */
  wide?: number;
  /** Slack. 0 to 2, 1 as made. */
  give?: number;
  /** Polish. 0 to 2, 1 as made. */
  shine?: number;
}>;
export default effect;
