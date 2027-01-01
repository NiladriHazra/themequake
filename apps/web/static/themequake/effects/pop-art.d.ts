import type { Effect } from "../index.js";

/** Pow. A comic book burst, then printed dots that grow until they are the other page. */
declare const effect: Effect<{
  /** First ink. A hex colour, #ff3d5a as made. */
  a?: string;
  /** Second ink. A hex colour, #ffd22e as made. */
  b?: string;
  /** Outline. A hex colour, #17141c as made. */
  line?: string;
  /** Dot size. 0.5 to 2.5, 1 as made. */
  dot?: number;
  /** Spikes. 7 to 24, 13 as made. */
  spikes?: number;
  /** Burst. 0 to 2, 1 as made. */
  burst?: number;
  /** Rays. 0 to 1, 1 as made. */
  rays?: number;
}>;
export default effect;
