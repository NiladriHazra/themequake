import type { Effect } from "../index.js";

/** A little yellow coupe drifts across the page, and night pours out of the tyre smoke. */
declare const effect: Effect<{
  /** Paint. The colour of the car. A hex colour, #f2b705 as made. */
  paint?: string;
  /** Size. How big the car is. 0.5 to 1.8, 1 as made. */
  size?: number;
  /** Headlight colour. The colour of the light in front of the car. A hex colour, #ffe9b8 as made. */
  lamps?: string;
  /** Headlights. How bright the headlights are. 0 to 2, 1 as made. */
  beam?: number;
  /** Brake lights. The red glow behind the car in a corner. 0 to 2.5, 1 as made. */
  brakes?: number;
  /** Shadow. The shadow under the car. 0 to 1.6, 1 as made. */
  shadow?: number;
  /** Drift. How far the tail slides out in the corners. 0 to 1.6, 0.8 as made. */
  drift?: number;
  /** First corner. How wide the first corner is. 0.3 to 1.5, 1 as made. */
  loop?: number;
  /** Tyre marks. How dark the lines behind the wheels are. 0 to 2, 1 as made. */
  marks?: number;
  /** Smoke. How thick the tyre smoke is. 0 to 1.5, 1 as made. */
  smoke?: number;
  /** Size of the clouds. Whether the smoke comes in small puffs or big clouds. 0.5 to 2.5, 1 as made. */
  puff?: number;
  /** New page spreads. How quickly your new page opens up behind the car. 0.4 to 2.2, 1 as made. */
  pour?: number;
}>;
export default effect;
