import type { Effect } from "../index.js";

/** A comb pulls the page into marbled paper, then the pattern runs back into place. */
declare const effect: Effect<{
  /** First paint. A hex colour, #e4572e as made. */
  one?: string;
  /** Second paint. A hex colour, #1f4e79 as made. */
  two?: string;
  /** Third paint. A hex colour, #e9c46a as made. */
  three?: string;
  /** Comb. 0.4 to 2, 1 as made. */
  comb?: number;
  /** Paint. 0 to 1, 1 as made. */
  paint?: number;
}>;
export default effect;
