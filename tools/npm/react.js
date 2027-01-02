"use client";
// the same two things, as React components. there is no JSX in here, so nothing has to be compiled
import { createElement, useEffect, useRef } from "react";
import { themequake } from "./index.js";
import "./switches/index.js";

/** A button that changes the theme with an effect. */
export function ThemeButton({ effect, from, speed, attribute, flip, children = "Theme", ...rest }) {
  const button = useRef(null), latest = useRef(flip);
  useEffect(() => void (latest.current = flip));
  useEffect(() => themequake(button.current, { effect, from, speed, attribute, flip: latest.current && ((dark) => latest.current(dark)) }).destroy, []);
  return createElement("button", { type: "button", ...rest, ref: button }, children);
}

// the switch draws itself, often before React has looked at it. told that the inside is raw HTML, React leaves it alone
const own = { __html: "" };
/** One of the switches: <ThemeSwitch look="lamp" /> */
export function ThemeSwitch({ names, ...rest }) {
  return createElement("theme-switch", { ...rest, names: names ? "" : undefined, suppressHydrationWarning: true, dangerouslySetInnerHTML: own });
}
