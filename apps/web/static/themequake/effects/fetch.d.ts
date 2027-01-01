import type { Effect } from "../index.js";

/** A puppy you never see tears round your page, then lands in the middle of it with one enormous paw. */
declare const effect: Effect<{
  /** Paws. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Wildness. 0 to 2, 1 as made. */
  wild?: number;
  /** Last paw. 0.6 to 1.5, 1 as made. */
  spread?: number;
  /** Weight. 0 to 2, 1 as made. */
  press?: number;
  /** Glow. A hex colour, #ffd9a0 as made. */
  glow?: string;
}>;
export default effect;
