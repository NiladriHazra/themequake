import type { Effect } from "../index.js";

/** The sun sinks through the page in rings of colour and pulls the night down after it. */
declare const effect: Effect<{
  /** Sun. A hex colour, #ffe9b0 as made. */
  sun?: string;
  /** Near the sun. A hex colour, #ff9a4a as made. */
  near?: string;
  /** Far from it. A hex colour, #7a2a86 as made. */
  far?: string;
  /** Size. 0.5 to 2, 1 as made. */
  size?: number;
  /** Rings. 2 to 9, 5 as made. */
  bands?: number;
  /** Wave. 0 to 2.5, 1 as made. */
  wave?: number;
  /** Glow. 0 to 2, 1 as made. */
  glow?: number;
}>;
export default effect;
