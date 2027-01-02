import type { Effect } from "../index.js";

/** Thousands of metal pins push through the page, catch the light, and sink under the other one. */
declare const effect: Effect<{
  /** Size. How thick each pin is. Small pins show more of your page. 0.6 to 2.5, 1 as made. */
  size?: number;
  /** Height. How far the pins push out of your page. 0 to 2, 1 as made. */
  tall?: number;
  /** Words stand out. How much higher the pins rise where your page has words and shapes. 0 to 3, 1 as made. */
  words?: number;
  /** Hills. How much the whole bed of pins rolls up and down. 0 to 2.5, 1 as made. */
  hills?: number;
  /** Wave. Whether the pins rise all at once or in a wave from the button. 0.2 to 2.5, 1 as made. */
  wave?: number;
  /** Seen from below. How much of the sides of the pins you see. 0 to 2, 1 as made. */
  lean?: number;
  /** Colour. The colour of the metal. A hex colour, #ffffff as made. */
  metal?: string;
  /** Page colours. How much the pins take on the colours of your page. 0 to 1, 0.8 as made. */
  tone?: number;
  /** Shine. How brightly the lamp glints on the pins. 0 to 6, 1 as made. */
  shine?: number;
  /** Shadows. The shadow tall pins throw on the ones behind them. 0 to 1.47, 1 as made. */
  shade?: number;
  /** Dark between pins. How dark it is down between the pins. 0 to 1.2, 1 as made. */
  gaps?: number;
}>;
export default effect;
