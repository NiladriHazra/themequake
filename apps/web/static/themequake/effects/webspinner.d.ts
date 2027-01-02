import type { Effect } from "../index.js";

/** A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it. */
declare const effect: Effect<{
  /** Size. How big the spider is. 0.5 to 2, 1 as made. */
  size?: number;
  /** Laps. How many times it runs round to spin the web. 1 to 6, 3 as made. */
  laps?: number;
  /** Straight lines. How many lines it shoots to the edges. 8 to 24, 15 as made. */
  lines?: number;
  /** Rings. How many rings the web has. 6 to 30, 15 as made. */
  rings?: number;
  /** Slack. How much the rings hang between the lines. 0 to 2, 1 as made. */
  sag?: number;
  /** Shadow. The shadow of the web on your page. 0 to 2.4, 1 as made. */
  shade?: number;
  /** Thickness. How thick the thread is. 0.5 to 3, 1 as made. */
  silk?: number;
  /** Colour. The colour of the thread. A hex colour, #ffffff as made. */
  colour?: string;
  /** Rainbow. How much colour the light makes in the thread. 0 to 3, 1 as made. */
  rainbow?: number;
  /** Dew. The small drops of water on the thread. 0 to 3, 1 as made. */
  dew?: number;
  /** Twist. How far your page turns as it is wrapped. 0 to 2.5, 1 as made. */
  twist?: number;
  /** Size of the parcel. How small your page is in the end. 0.5 to 1.8, 1 as made. */
  bundle?: number;
  /** Wrapping. The white threads round the parcel. 0 to 1.15, 1 as made. */
  wrap?: number;
}>;
export default effect;
