import type { Effect } from "../index.js";

/** The page turns in rings like a safe dial until every ring lines up. */
declare const effect: Effect<{
  /** Rings. How many rings the page is cut into. 3 to 9, 5 as made. */
  rings?: number;
  /** Turns. How many times each ring goes round before it stops. 1 to 3, 1 as made. */
  turns?: number;
  /** Starts with. Which ring moves first. outside as made. */
  order?: "outside" | "inside";
  /** One by one. Whether the rings turn together or one after another. 0 to 1.3, 1 as made. */
  late?: number;
  /** Click. How far a ring runs past its place before it drops back. 0 to 4, 1 as made. */
  click?: number;
  /** Colour. The colour of the steel edges and the metal underneath. A hex colour, #c9cdd6 as made. */
  metal?: string;
  /** Edge width. How thick the metal edge of each ring is. 0.4 to 3.5, 1 as made. */
  lip?: number;
  /** Shine. The light that lies across the rings while they turn. 0 to 5, 1 as made. */
  shine?: number;
  /** Scale. How clearly you see the little lines along each ring. 0 to 1.8, 1 as made. */
  marks?: number;
  /** Depth. How deeply the rings are cut into the page. 0 to 3, 1 as made. */
  deep?: number;
  /** Bright circle. The circle of light where each ring changes to your new page. 0 to 4, 1 as made. */
  glow?: number;
}>;
export default effect;
