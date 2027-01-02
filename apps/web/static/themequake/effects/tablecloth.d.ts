import type { Effect } from "../index.js";

/** One hand, one pull, and the page is a sheet of silk leaving the room. */
declare const effect: Effect<{
  /** Stiffness. Whether your page moves like silk or like heavy canvas. 0 to 1, 0.35 as made. */
  stiff?: number;
  /** Flutter. How much the cloth waves as it is pulled away. 0 to 2, 0.8 as made. */
  flutter?: number;
  /** Threads. How clearly you see the threads of the cloth. 0 to 4, 0.4 as made. */
  weave?: number;
  /** Silk. How much light slides over the folds. 0 to 4, 0.9 as made. */
  shine?: number;
  /** Folds. How dark the folds get. 0 to 2, 1 as made. */
  folds?: number;
  /** Shadow. The shadow the cloth throws on your new page. 0 to 1.8, 1 as made. */
  shadow?: number;
  /** Soft shadow. How blurred that shadow is. 0.1 to 3, 1 as made. */
  soft?: number;
}>;
export default effect;
