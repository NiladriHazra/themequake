import type { Effect } from "../index.js";

/** The old page steps back and dims while the new one comes up over it. */
declare const effect: Effect<{
  /** Corners. 0 to 0.16, 0.06 as made. */
  round?: number;
  /** Dim. 0 to 1.5, 1 as made. */
  dim?: number;
}>;
export default effect;
