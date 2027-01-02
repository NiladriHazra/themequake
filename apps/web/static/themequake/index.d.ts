export type Setting = number | string;
export interface Control {
  label: string;
  /** A slider when left out. A seed is a number with no more or less to it, only other. */
  type?: "color" | "choice" | "seed";
  choices?: string[];
  /** Where it belongs, what it does, and the moment of the film (0 to 1) that shows it best. */
  group?: string;
  hint?: string;
  at?: number;
  /** For its two example pictures: how close to look (0 for no pictures), where (0 to 1 across the page), and words for the least and the most. */
  near?: number;
  eye?: [number, number];
  ends?: [string, string];
  /** When a still says too little: the two pictures play from this moment to that one. */
  move?: [number, number];
  /** Only shown once these are at least this much, because it would change nothing before. */
  needs?: Record<string, number>;
  /** What the number counts, said after it. "%" shows 0.35 as 35. Left out, a value of 1 is a multiple. */
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  value: Setting;
}
/** An effect with its settings filled in. */
export interface Made {
  fx: unknown;
  opts: Record<string, Setting>;
  /** hand: somebody is pointing at it, so it goes before everything else. */
  warm(hand?: boolean): Promise<void>;
  play(click: { toDark: boolean; origin: [number, number]; flip: () => void }): Promise<void>;
  turn(): boolean;
}
/** Call it with settings, or hand it over as it is. */
export interface Effect<S = Record<string, Setting | undefined>> {
  (settings?: S & { speed?: number }): Made;
  id: string;
  title: string;
  line: string;
  seconds: number;
  controls: Record<string, Control>;
  defaults: Record<string, Setting>;
  /** What happens when: [moment of the film, name]. */
  moments: [number, string][];
}
export type Place = "center" | "top" | "bottom" | "left" | "right" | "top left" | "top right" | "bottom left" | "bottom right" | [number, number] | Element | (string & {});
export interface Options {
  // any effect fits, whatever its settings are
  effect: Made | ((settings?: any) => Made);
  /** Where it starts: a corner, [x, y] in pixels or 0 to 1, an element or a selector. The button by default. */
  from?: Place | null;
  /** 1 is as made, 2 is twice as fast. */
  speed?: number;
  /** "class" puts .dark on <html>. Anything else is set to "dark" or "light", like "data-theme". */
  attribute?: string;
  /** Changes the theme your own way. */
  flip?: (dark: boolean) => void;
}
export interface Switch {
  play(from?: Place, button?: Element): Promise<void>;
  use(effect: Options["effect"]): Promise<void> | false | undefined;
  destroy(): void;
}
/** Turns a button into a theme switch that takes the page apart. */
export function themequake(button: string | Element, options: Options): Switch;
export default themequake;

export interface Box {
  x: number;
  y: number;
  hx: number;
  hy: number;
  ink: boolean;
  round: number;
  size?: number;
}
export interface Pictures {
  tex: WebGLTexture[];
  rgb: number[][];
  w: number;
  h: number;
  dpr: number;
  words: Box[] | (() => Box[]);
}
export interface Film {
  (t: number, seconds?: number, shutter?: number): void;
  /** Draws a few moments very small, so the first real one is not late. */
  warm(stop?: () => boolean): Promise<Film>;
  onto(to: CanvasRenderingContext2D): void;
  free(): void;
}
/** Any moment of an effect over a pair of pictures you bring yourself. */
export function scene(fx: unknown, opts: Record<string, Setting>, pictures: Pictures & { origin: [number, number]; toDark: boolean; loose?: boolean }): Promise<Film>;
/** Holds one moment of an effect over the page. */
export function hold(effect: Made, options?: { toDark?: boolean; from?: Place }): Promise<(t?: number, seconds?: number) => void>;
export interface Hand {
  readonly held: boolean;
  readonly toDark: boolean;
  to(t: number, how?: { from?: Place | null; el?: Element | null; glide?: boolean }): void;
  run(dir?: 1 | -1, how?: { from?: Place | null; el?: Element | null }): Promise<void>;
  turn(): void;
  cut(): Promise<void>;
  use(next: Made): void;
  move(from: Place | null): void;
  drop(): void;
}
/** An effect in your hand: drag it, stop it half way, change its settings while the page hangs there, then let it finish or fall back. */
export function hand(effect: Made, options: { flip: (dark: boolean) => void; onmove?: (t: number, toDark: boolean, held: boolean) => void }): Hand;
/** Gets these effects ready in quiet moments, first to last, so their first play starts at once. A new list takes the place of the old one. */
export function early(effects: Made[]): void;
export function shoot(force?: boolean): Promise<Pictures>;
export function playing(): boolean;
export function isDark(): boolean;
export function define(fx: object): Effect;
