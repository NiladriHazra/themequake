import type { Effect } from "../index.js";

/** A black hole swallows your page, draws itself in, and opens again with the other one inside. */
declare const effect: Effect<{
  /** Size. How big the hole grows. 0.4 to 1.8, 1 as made. */
  size?: number;
  /** Bend light. How far light curves around the hole. Above 1 the ring folds over the top. 0.3 to 1.4, 1 as made. */
  lens?: number;
  /** Swirl. How much your page twists as it is pulled in. 0 to 3, 1.1 as made. */
  swirl?: number;
  /** Colour. The colour of the hot gas around the hole. A hex colour, #ff8a3c as made. */
  disc?: string;
  /** Width. How far the ring of gas reaches. 1.5 to 8, 4.6 as made. */
  wide?: number;
  /** Tilt. Whether you look at the ring from the side or from above. 2 to 60, 13 as made. */
  tilt?: number;
  /** Lean. How far the ring leans to one side. -60 to 60, -18 as made. */
  roll?: number;
  /** Turning speed. How fast the gas goes round. Press play to see it. 0 to 4, 1 as made. */
  spin?: number;
  /** Inner ring. The thin bright circle right at the edge of the black. 0 to 3, 1 as made. */
  ring?: number;
  /** Glow. How bright everything burns. 0.2 to 2, 1 as made. */
  glow?: number;
  /** Stars. The stars you see where your page used to be. 0 to 4, 1 as made. */
  stars?: number;
  /** Flash. A burst of light as the other page breaks through. 0 to 3, 1 as made. */
  flash?: number;
  /** Unwind. How much the new page turns as it opens up. 0 to 2.5, 1 as made. */
  unwind?: number;
}>;
export default effect;
