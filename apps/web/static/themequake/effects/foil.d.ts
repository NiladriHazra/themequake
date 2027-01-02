import type { Effect } from "../index.js";

/** The page turns to holographic foil under a passing light, and the theme changes along its brightest line. */
declare const effect: Effect<{
  /** Width. How wide the band of light is. 0.4 to 2, 1 as made. */
  spread?: number;
  /** Slant. How much the light leans as it crosses. -1 to 1, 0.42 as made. */
  lean?: number;
  /** Bright line. The white line where the theme changes. 0 to 2.5, 1 as made. */
  line?: number;
  /** Strength. How strongly the foil shows on your page. 0 to 2, 1 as made. */
  colour?: number;
  /** Rainbow. Whether the foil is silver or full of colour. 0 to 2.9, 1 as made. */
  vivid?: number;
  /** Pattern size. How big the curls pressed into the foil are. 0.4 to 2.5, 1 as made. */
  size?: number;
  /** Curls. How much the pattern curls. 0 to 2, 1 as made. */
  swirl?: number;
  /** Brushed metal. The fine scratches along the foil. 0 to 2.5, 1 as made. */
  grain?: number;
  /** Sparkle. Tiny grains that flash as the light goes over them. 0 to 5, 1 as made. */
  sparkle?: number;
  /** Raised letters. How much your words stand out of the foil. 0 to 4, 1 as made. */
  emboss?: number;
}>;
export default effect;
