import type { Place } from "../index.js";
export const site: { button: string | Element | null; attribute: string; from: Place | null; speed: number };
export function root(): HTMLElement;
export function isDark(): boolean;
export function calm(): boolean;
export function paint(el: Element, dark: boolean): void;
export function still(change: () => void): void;
export function origin(button: Element | null, from?: Place | null): [number, number];
