import type { Effect } from "../index.js";

/** A front of glowing gas crosses the page. It loosens into dust on one side and gathers as the other theme on the far side. */
declare const effect: Effect<{
  /** First gas. The colour of one half of the cloud. A hex colour, #ff4f8b as made. */
  one?: string;
  /** Second gas. The colour of the other half. A hex colour, #3f7bff as made. */
  two?: string;
  /** Brightness. How strongly the gas glows. 0.1 to 2.5, 1 as made. */
  gas?: number;
  /** Bright threads. The thin glowing lines inside the cloud. 0 to 4, 1 as made. */
  threads?: number;
  /** Detail. Whether the cloud is made of a few big shapes or many small ones. 0.4 to 2.5, 1 as made. */
  fine?: number;
  /** Stars. The small stars in the cloud. 0 to 2, 1 as made. */
  stars?: number;
  /** The big star. The star that lights up half way. 0 to 3, 1 as made. */
  flare?: number;
  /** Swirl. How far your page is pulled out of shape as it turns to gas. 0.3 to 2, 1 as made. */
  drift?: number;
  /** Width. How wide the cloud is as it crosses. 0.25 to 0.9, 0.5 as made. */
  band?: number;
  /** Dust. The glowing grains your page breaks into. 0 to 4, 1 as made. */
  dust?: number;
}>;
export default effect;
