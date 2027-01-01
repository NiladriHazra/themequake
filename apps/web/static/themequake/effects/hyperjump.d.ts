import type { Effect } from "../index.js";

/** Punch it. You fly through the words of your page, they stretch into starlight, and the other page comes out of the same point. */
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
