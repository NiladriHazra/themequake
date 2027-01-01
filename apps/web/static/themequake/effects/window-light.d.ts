import type { Effect } from "../index.js";

/** The light from a window crosses the page as if a whole day passed. */
declare const effect: Effect<{
  /** Sunlight. The colour of the light by day. A hex colour, #ffcf8a as made. */
  sun?: string;
  /** Moonlight. The colour of the light by night. A hex colour, #a9c2ff as made. */
  moon?: string;
  /** Dark room. How dark the room gets around the light. 0 to 1.3, 1 as made. */
  dim?: number;
  /** Soft edges. How blurred the edges of the light are. 0.3 to 2.5, 1 as made. */
  soft?: number;
  /** Dust. Specks that float through the light. 0 to 5, 1 as made. */
  dust?: number;
  /** Size. How big the window is on your page. 0.6 to 1.5, 1 as made. */
  size?: number;
  /** Panes across. How many panes of glass sit side by side, in pairs. 1 to 4, 2 as made. */
  panes?: number;
  /** Panes down. How many panes of glass sit on top of each other. 1 to 6, 3 as made. */
  rows?: number;
  /** Bars. How thick the bars between the panes are. 0.004 to 0.07, 0.02 as made. */
  bars?: number;
  /** Slant. How far the light leans over when the sun is low. 0 to 1.6, 1 as made. */
  slant?: number;
  /** Leaves. The shadow of a tree outside the window. 0 to 1, 0.62 as made. */
  leaves?: number;
  /** Wind. How much the leaves move. Press play to see it. 0 to 4, 1 as made. */
  wind?: number;
}>;
export default effect;
