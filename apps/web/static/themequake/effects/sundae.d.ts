import type { Effect } from "../index.js";

/** Warm honey runs down the page, clear at its edges and deep where it gathers. */
declare const effect: Effect<{
  /** Flavour. The colour of the sauce. Try chocolate brown or mint. A hex colour, #f58a0c as made. */
  sauce?: string;
  /** Clearness. How well you see your page through it. 0 to 1, 0.85 as made. */
  clear?: number;
  /** Helping. How much is poured, and how long it covers the page. 0.5 to 1.6, 1 as made. */
  thick?: number;
  /** Gloss. How brightly the window shines in it. 0 to 2, 1 as made. */
  gloss?: number;
  /** Drip width. How wide each drip is. 0.6 to 2, 1 as made. */
  wide?: number;
  /** Drips. How many drips run ahead of the rest. 0 to 1.15, 1 as made. */
  many?: number;
  /** Uneven. Whether the drips run level or race each other. 0 to 1.8, 1 as made. */
  odd?: number;
  /** Ragged end. How unevenly the last of it leaves the page. 0 to 3, 1 as made. */
  cling?: number;
  /** Glowing edges. The light that gathers in the edge of each drip. 0 to 2.5, 1 as made. */
  rim?: number;
  /** Bends the page. How much the sauce bends what is under it. 0 to 3, 1 as made. */
  bend?: number;
  /** Shadow. The shade it throws on your page. 0 to 2.5, 1 as made. */
  shade?: number;
}>;
export default effect;
