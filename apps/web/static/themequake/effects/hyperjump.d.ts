import type { Effect } from "../index.js";

/** Punch it. Every letter stretches into a line of starlight, and the stars shrink back into the other page. */
declare const effect: Effect<{
  /** Light. A hex colour, #8fb4ff as made. */
  blue?: string;
  /** Brightness. 0 to 2.5, 1 as made. */
  stars?: number;
  /** Stretch. 0.2 to 2, 1 as made. */
  long?: number;
  /** Twist. -3 to 3, 1 as made. */
  twist?: number;
  /** Shake. 0 to 2, 1 as made. */
  shake?: number;
}>;
export default effect;
