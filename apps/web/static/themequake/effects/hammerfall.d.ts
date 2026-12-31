import type { Effect } from "../index.js";

/** A storm hammer hits the glass and your page comes down in pieces. */
declare const effect: Effect<{
  /** Lightning. A hex colour, #7cc4ff as made. */
  lightning?: string;
  /** Pieces. 60 to 420, 240 as made. */
  pieces?: number;
  /** Force. 0.4 to 2, 1 as made. */
  force?: number;
  /** Bolts. 0 to 12, 5 as made. */
  bolts?: number;
  /** Throw. 0 to 2.5, 1 as made. */
  spin?: number;
  /** Storm. 0 to 1.4, 1 as made. */
  storm?: number;
  /** Shake. 0 to 2, 1 as made. */
  shake?: number;
}>;
export default effect;
