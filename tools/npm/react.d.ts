import type { ButtonHTMLAttributes, HTMLAttributes, ReactElement } from "react";
import type { Options } from "./index.js";
import type { Look } from "./switches/index.js";

/** A button that changes the theme with an effect. The options are read once: give it another `key` to change them. */
export function ThemeButton(props: Options & ButtonHTMLAttributes<HTMLButtonElement>): ReactElement;

export interface ThemeSwitchProps extends HTMLAttributes<HTMLElement> {
  look?: Look;
  /** Shows the words on `three`. */
  names?: boolean;
  /** Your own words, for other languages. */
  label?: string;
  light?: string;
  dark?: string;
  system?: string;
  /** Changes only this part of the page, and saves nothing. */
  within?: string;
}
/** One of the switches: <ThemeSwitch look="lamp" /> */
export function ThemeSwitch(props: ThemeSwitchProps): ReactElement;
