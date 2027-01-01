import type { Effect } from "../index.js";

/** A clean circle opens from the button. Quick enough to use every day. */
declare const effect: Effect<{
  /** Lens. 0 to 3, 1 as made. */
  bend?: number;
  /** Rim. 0.3 to 3, 1 as made. */
  soft?: number;
}>;
export default effect;
