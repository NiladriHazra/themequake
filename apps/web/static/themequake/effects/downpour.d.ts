import type { Effect } from "../index.js";

/** The page fogs up behind wet glass. One pass of the wiper and it's night out. */
declare const effect: Effect<{
  /** Rain. How many drops land on the glass. 0.2 to 1, 0.86 as made. */
  rain?: number;
  /** Drop size. How big the drops are. 0.5 to 2, 1 as made. */
  drops?: number;
  /** Running drops. How fast drops run down the glass. 0 to 2, 1 as made. */
  streak?: number;
  /** Rain in the air. The streaks that fall in front of the glass. 0 to 4, 1 as made. */
  air?: number;
  /** Bends the page. How much your page is turned over inside each drop. 0 to 3, 1 as made. */
  lens?: number;
  /** Glint. The little highlights on the drops. 0 to 2.5, 1 as made. */
  glint?: number;
  /** Fog. How steamed up the glass gets. 0 to 1, 0.72 as made. */
  mist?: number;
  /** Grey weather. How much colour the rain takes out of your page. 0 to 2, 1 as made. */
  cold?: number;
  /** Lightning. The flash just before the wiper comes. 0 to 1.5, 0.6 as made. */
  storm?: number;
  /** Wipes from. The side the wiper starts on. left as made. */
  side?: "left" | "right";
  /** Water it pushes. The ridge of water in front of the blade. 0 to 3, 1 as made. */
  push?: number;
}>;
export default effect;
