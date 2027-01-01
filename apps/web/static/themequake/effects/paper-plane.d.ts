import type { Effect } from "../index.js";

/** The page folds itself into a paper plane, one crease at a time, and flies away. */
declare const effect: Effect<{
  /** Back of the paper. The colour of the side you see once it folds. A hex colour, #f2eee4 as made. */
  paper?: string;
  /** Grain. How much you see the fibres of the paper. 0 to 6, 1 as made. */
  grain?: number;
  /** See-through. How much of your page shows through the back of the paper. 0 to 0.6, 0.09 as made. */
  thin?: number;
  /** Light and shade. How much each side darkens as it turns away from the light. 0 to 1.6, 1 as made. */
  relief?: number;
  /** Bend. How much the paper curves as it goes over. 0 to 2, 1 as made. */
  bend?: number;
  /** Plane size. How big the finished plane is. 0.5 to 1.5, 1 as made. */
  size?: number;
  /** Climb. How steeply it leaves the page. 0 to 2, 1 as made. */
  climb?: number;
  /** Dip. How far it drops before it rises. 0 to 3, 1 as made. */
  dip?: number;
  /** Wobble. How much the wings rock. 0 to 4, 1 as made. */
  sway?: number;
  /** Banks. How far it leans over as it flies off. 0 to 3, 1 as made. */
  bank?: number;
  /** Darkness. How dark its shadow on the page is. 0 to 1.8, 1 as made. */
  depth?: number;
  /** Softness. How blurred the shadow is. 0.15 to 2, 1 as made. */
  soft?: number;
  /** Distance. How far the shadow falls from the paper. 0 to 2.5, 1 as made. */
  high?: number;
}>;
export default effect;
