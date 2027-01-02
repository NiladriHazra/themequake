import type { Effect, Made, Options } from "../index.js";

export type Mode = "light" | "dark" | "system";
/** lever, rocker, mercury, lamp, key, shutter, jelly, flap and slide are made objects that turn dark mode on and off, dial, glass and wheel also offer the visitor's device setting. button, plain, word, three and menu are plain ones. */
export type Look = "lever" | "rocker" | "mercury" | "lamp" | "dial" | "glass" | "key" | "shutter" | "jelly" | "flap" | "slide" | "wheel" | "button" | "plain" | "word" | "three" | "menu";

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
