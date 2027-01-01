import type { Effect } from "../index.js";

/** Cracks run through the page and fill with gold. Each piece turns over, edged in it, and the seams heal. */
declare const effect: Effect<{
  /** Gold. The colour of the metal in the seams and on the broken edges. A hex colour, #f2b23e as made. */
  gold?: string;
  /** Seam width. How wide the filled cracks are. 0.3 to 2.5, 1 as made. */
  wide?: number;
  /** Shine. How brightly the gold catches the light. 0 to 2, 1 as made. */
  shine?: number;
  /** Running light. The glow that runs through the seams as they fill. 0 to 5, 1 as made. */
  light?: number;
  /** Shimmer. How fast the light dances on the gold. 0 to 5, 1 as made. */
  flow?: number;
  /** Piece size. How big the pieces are. 0.5 to 2, 1 as made. */
  size?: number;
  /** Crooked cracks. How much the cracks wander. 0 to 2, 1 as made. */
  crook?: number;
  /** Depth. How thick the pieces are, and how far they tip towards you as they turn. 0 to 4, 1 as made. */
  lift?: number;
  /** Light and shade. How much a piece darkens and brightens as it turns. 0 to 2.2, 1 as made. */
  relief?: number;
  /** Spreads out. Whether the pieces turn together or one after another from the button. 0 to 1, 1 as made. */
  late?: number;
  /** Uneven timing. How much neighbours fall out of step. 0 to 1.6, 1 as made. */
  luck?: number;
}>;
export default effect;
