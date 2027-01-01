import type { Effect } from "../index.js";

/** The page turns into typed characters that scramble and settle. */
declare const effect: Effect<{
  /** Type. A hex colour, #7dffb0 as made. */
  ink?: string;
  /** Size. 0.5 to 2, 1 as made. */
  size?: number;
  /** Own colours. 0 to 1, 0.9 as made. */
  own?: number;
}>;
export default effect;
