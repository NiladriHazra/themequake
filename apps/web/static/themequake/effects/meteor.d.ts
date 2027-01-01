import type { Effect } from "../index.js";

/** A rock falls right across your page, lands by your switch, and the page burns away from it. */
declare const effect: Effect<{
  /** Fire. A hex colour, #ff7a1c as made. */
  fire?: string;
  /** Rock. 0.5 to 2, 1 as made. */
  size?: number;
  /** Tail. 2 to 16, 9 as made. */
  tail?: number;
  /** Scorch. 0.3 to 2, 1 as made. */
  burn?: number;
  /** Sparks. 0 to 900, 460 as made. */
  sparks?: number;
  /** Shake. 0 to 2, 1 as made. */
  shake?: number;
}>;
export default effect;
