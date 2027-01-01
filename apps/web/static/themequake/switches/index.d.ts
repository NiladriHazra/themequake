import type { Effect, Made, Options } from "../index.js";

export type Mode = "light" | "dark" | "system";
/** button, eclipse, slide, sky and word turn dark mode on and off. three, menu and cards also offer the visitor's device setting. */
export type Look = "button" | "eclipse" | "slide" | "sky" | "word" | "three" | "menu" | "cards";

export interface Theme {
  /** What the visitor asked for. */
  readonly mode: Mode;
  /** What is on screen now. */
  readonly dark: boolean;
  /** "class" puts .dark on <html>. Anything else is set to "dark" or "light", like "data-theme". */
  attribute: string;
  /** Changes the theme and saves it. The effect, if there is one, starts from `el`. */
  set(mode: Mode, el?: Element): Promise<void> | void;
  toggle(el?: Element): Promise<void> | void;
  /** Calls back now and after every change. Gives back a function that stops it. */
  watch(f: (theme: Theme) => void): () => void;
  /** Plays an effect on every change, or none with null. */
  use(effect: any, options?: { from?: any; speed?: number; attribute?: string }): void;
}
export const theme: Theme;
