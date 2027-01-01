import type { Effect } from "../index.js";

/** The pupil of an eye opens from the button until the page is dark, and narrows back to it in the light. */
declare const effect: Effect<{
  /** Inner colour. A hex colour, #e2a23c as made. */
  inner?: string;
  /** Outer colour. A hex colour, #2b8fa3 as made. */
  outer?: string;
  /** Width. 0.4 to 1.8, 1 as made. */
  width?: number;
  /** Fibres. 0 to 2, 1 as made. */
  fibres?: number;
  /** Shine. 0 to 2, 1 as made. */
  wet?: number;
}>;
export default effect;
