import type { Effect } from "../index.js";

/** A wave slides up the page like a beach and leaves the new theme wet behind it. */
declare const effect: Effect<{
  /** Water colour. The colour of the sea. A hex colour, #1f8f9c as made. */
  sea?: string;
  /** Strength of colour. How much of your page the water hides. 0 to 1.4, 1 as made. */
  deep?: number;
  /** Dancing light. The moving net of sunlight on the sea floor. 0 to 3, 1 as made. */
  net?: number;
  /** Bends the page. How much your page wobbles under the water. 0 to 3, 1 as made. */
  bend?: number;
  /** Foam. How much white foam the wave carries. 0 to 2, 1 as made. */
  foam?: number;
  /** Size of the holes. How big the holes in the foam are. 0.4 to 2.5, 1 as made. */
  lace?: number;
  /** Uneven edge. How much the edge of the wave goes in and out. 0.3 to 2, 1 as made. */
  swell?: number;
  /** Wet sand. How dark and shiny the page stays where the water has been. 0 to 2, 1 as made. */
  wet?: number;
}>;
export default effect;
