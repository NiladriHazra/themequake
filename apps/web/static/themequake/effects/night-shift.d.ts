import type { Effect } from "../index.js";

/** Something disturbs the roost. A thousand bats carry the daylight off. */
declare const effect: Effect<{
  /** Bats. 100 to 1600, 900 as made. */
  count?: number;
  /** Size. 0.5 to 2, 1 as made. */
  size?: number;
  /** Flap. 0.4 to 2, 1 as made. */
  flap?: number;
  /** In your face. 0 to 1.1, 0.9 as made. */
  near?: number;
  /** Ragged. 0 to 2, 1 as made. */
  ragged?: number;
  /** Coat. A hex colour, #0c0c10 as made. */
  coat?: string;
  /** Eyes. A hex colour, #ff3b1f as made. */
  eye?: string;
}>;
export default effect;
