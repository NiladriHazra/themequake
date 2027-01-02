import type { Effect } from "../index.js";

/** A pink bubble swells out of the button, wobbles, and pops. Night was inside it. */
declare const effect: Effect<{
  /** Gum colour. The colour of the gum. A hex colour, #ff6fae as made. */
  gum?: string;
  /** Size. How big the bubble gets before it pops. 0.5 to 1.4, 1 as made. */
  size?: number;
  /** See-through. How well you see the new page through the gum when it is stretched thin. 0 to 1, 1 as made. */
  thin?: number;
  /** Wobble. How much the bubble trembles, most of all just before the pop. 0 to 2.5, 1 as made. */
  wobble?: number;
  /** Between breaths. How much the bubble shrinks while it waits for the second breath. 0 to 4, 1 as made. */
  sip?: number;
  /** Pops at. How long it holds before it gives way. 0.42 to 0.72, 0.58 as made. */
  pop?: number;
  /** Stretch. How uneven the torn edge is. 0 to 2, 1 as made. */
  strands?: number;
  /** Edge. How fat the rolled up edge of gum is. 0.3 to 2.2, 1 as made. */
  lip?: number;
  /** Drops. How many drops of gum fly off. 0 to 30, 14 as made. */
  drops?: number;
  /** Drop size. How big those drops are. 0.4 to 3, 1 as made. */
  drop?: number;
  /** Gloss. The light from the window on the gum. 0 to 2, 1 as made. */
  gloss?: number;
  /** Shading. How dark the gum gets on its lower side. 0 to 3, 1 as made. */
  shade?: number;
  /** Shadow. The shadow of the bubble on your page. 0 to 2.5, 1 as made. */
  shadow?: number;
}>;
export default effect;
