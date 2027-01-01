import type { Effect } from "../index.js";

/** A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it. */
declare const effect: Effect<{
  /** Spider. 0.5 to 2, 1 as made. */
  size?: number;
  /** Web. 6 to 30, 15 as made. */
  rings?: number;
  /** Silk. 0.5 to 3, 1 as made. */
  silk?: number;
  /** Slack. 0 to 2, 1 as made. */
  sag?: number;
}>;
export default effect;
