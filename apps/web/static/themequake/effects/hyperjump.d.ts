import type { Effect } from "../index.js";

/** Punch it. The page stretches into starlight and comes out the other side. */
declare const effect: Effect<{
  /** Light. A hex colour, #4d86ff as made. */
  blue?: string;
  /** Stars. 0 to 2.5, 1 as made. */
  stars?: number;
  /** Stretch. 0.2 to 2, 1 as made. */
  long?: number;
  /** Twist. -3 to 3, 0.5 as made. */
  twist?: number;
  /** Shake. 0 to 2, 1 as made. */
  shake?: number;
}>;
export default effect;
