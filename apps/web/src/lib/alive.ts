// the object on each tile, and how it keeps itself busy. u goes round from 0 to 1 and ends where it began
import { FULL, HEAD, mesh, program } from "$themequake/core/gl.js";
import { portrait, type Pose } from "$themequake/core/portrait.js";
import { world } from "./worlds";

/** How it stands in its world, when that is not how it likes to be seen on its own. */
type Tile = [model: string, idle: ((u: number) => Pose) | null, stand?: Pose];
type Model = { default: { show: Pose & { bg: string } } };
type Draw = (p: Pose) => boolean;
const { sin, cos, PI, max, abs } = Math;
const T = PI * 2;
const sw = (u: number, n = 1, p = 0) => sin((u * n + p) * T);
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (a: number, b: number, x: number) => ss(a, (a + b) / 2, x) * (1 - ss((a + b) / 2, b, x));
const tiles: Record<string, Tile> = {
  hammerfall: ["hammer", (u) => ({ yaw: -0.55 + 0.3 * sw(u), roll: -0.5 + 0.07 * sw(u, 1, 0.25), up: 0.012 * sw(u, 2), j: [0.35 + 0.9 * bump(0.3, 0.55, u) + 0.6 * bump(0.5, 0.62, u)] })],
  zip: ["zipper", (u) => ({ yaw: -0.42 + 0.14 * sw(u), j: [0.55 - 0.45 * bump(0.1, 0.9, u)] })],
  symbiote: ["symbiote", (u) => ({ yaw: 0.42 - 0.5 * bump(0.1, 0.9, u), roll: -0.06 + 0.05 * sw(u), j: [0.8 - 0.45 * bump(0.05, 0.4, u) + 0.35 * bump(0.45, 0.9, u)] })],
  "event-horizon": ["hole", null],
  "night-shift": ["bat", (u) => ({ yaw: -0.25 + 0.2 * sw(u), up: -0.03 * sw(u, 4, 0.2), j: [-0.35 * cos(u * T * 4) - 0.1 + 0.1 * cos(u * T * 4)] })],
  tablecloth: ["sheet", (u) => ({ yaw: 0.5 + 0.45 * sw(u) })],
  "nine-lives": ["cat", (u) => ({ yaw: 0.35 - 0.12 * sw(u), j: [bump(0.6, 0.68, u), -0.1 + 0.3 * sw(u), 0.1 + 0.18 * sw(u, 1, 0.2), 0.2 + 0.7 * sw(u, 2), 1.0 * bump(0.12, 0.5, u), 0.35 + 0.4 * bump(0.4, 0.95, u)] })],
  downpour: ["umbrella", (u) => ({ yaw: 0.3 + (u * T) / 4, roll: -0.36 + 0.07 * sw(u), up: 0.015 * sw(u, 2) })],
  "heat-vision": ["visor", (u) => ({ yaw: -0.5 + 0.7 * bump(0, 1, u), j: [0.75 + 0.55 * bump(0.35, 0.75, u)] })],
  deadweight: ["kettlebell", (u) => ({ yaw: 0.45 + 0.35 * sw(u), roll: 0.12 * sw(u, 2) * ss(0, 0.2, u) * (1 - ss(0.6, 1, u)) })],
  "liquid-eclipse": ["corona", null],
  departures: ["flapclock", (u) => ({ yaw: -0.5 + 0.12 * sw(u), j: [u < 0.35 ? 0.35 + 0.65 * (u / 0.35) ** 2 : u < 0.6 ? 1 : 0.35 * ss(0.6, 0.95, u)] })],
  meteor: ["meteor", (u) => ({ yaw: 0.4 + u * T, pitch: 0.3, j: [1 + 0.3 * sw(u, 3)] })],
  moonhop: ["rabbit", (u) => { const k = (u * 2) % 1, h = max(0, sin(ss(0.2, 0.8, k) * PI)); return { yaw: 0.55 + 0.25 * sw(u), up: 0.13 * h, j: [h * 0.5, 0.75 * h + 0.1 * sw(u, 4), bump(0.45, 0.52, u), -0.1 * h, 0.2 * sw(u)] }; }],
  joyride: ["car", (u) => ({ yaw: -0.75 + 0.1 * sw(u), up: 0.004 * sw(u, 9), j: [u * T * 5, 0.32 * sw(u), 1, 0.03 * sw(u, 3), 0.06 * sw(u, 1, 0.1)] })],
  sentinel: ["shield", (u) => ({ yaw: -0.5 + 0.9 * bump(0, 1, u), pitch: 0.22 + 0.1 * sw(u), roll: 0.1 + (u * T) / 5 })],
  portal: ["gate", null],
  hyperjump: ["warp", null],
  spectrum: ["prism", (u) => ({ yaw: 0.5 + 0.65 * sw(u), pitch: 0.22 + 0.06 * sw(u, 1, 0.25), j: [2.4 + 0.8 * sw(u, 2)] })],
  "liquid-glass": ["drop", (u) => ({ yaw: 0.5 + 0.4 * sw(u), j: [u * T] })],
  webspinner: ["spider", (u) => ({ yaw: 0.35 + 0.2 * sw(u), up: 0.012 * abs(sw(u, 2)), j: [0.35 * sw(u, 3), 0.2 + 0.8 * bump(0.25, 0.75, u) + 0.12 * sw(u, 6), 0, 0.5 + 0.5 * sw(u, 5)] })],
  fetch: ["puppy", (u) => { const b = ss(0.1, 0.25, u) * (1 - ss(0.62, 0.78, u)); return { yaw: -0.5, up: 0, j: [0, 0, 0, 0, 0.6 * sw(u, 7), 0, b, 0.6, 0.25 * b, bump(0.83, 0.9, u), 0.1 * sw(u), 0.24 * sw(u, 1, 0.1)] }; }],
  blind: ["chimp", (u) => ({ roll: 0.16 * sw(u), yaw: 0.35 + 0.12 * sw(u, 1, 0.2), j: [2.85, 0.5 + 0.9 * bump(0.3, 0.8, u) + 0.2 * sw(u, 4) * bump(0.3, 0.8, u), -0.35 + 0.3 * sw(u, 1, 0.15), 0.5 + 0.3 * sw(u, 1, 0.3), 0.2 * sw(u), 0.6, bump(0.1, 0.18, u), 0.35, 0.12 - 0.2 * sw(u)] })],
};

const files = import.meta.glob<Model>("../../static/themequake/models/*.js");

// one canvas out of sight draws every cell, one after the other, and each keeps its own copy
type Put = (v: Record<string, unknown>) => void;
interface Made { draw: Draw; put: Put; show: Pose; glass: boolean }
let gl: HTMLCanvasElement | null = null;
let full: { draw(): void } | null = null;
let shot: WebGLTexture | null = null;
const made = new Map<string, Promise<Made>>();
export function ready(id: string) {
  let m = made.get(id);
  if (!m) {
    const name = tiles[id]![0];
    m = files[`../../static/themequake/models/${name}.js`]!().then(({ default: model }) => {
      const draw = portrait((gl ||= document.createElement("canvas")), model) as Draw;
      const g = gl.getContext("webgl2");
      if (!g) throw new Error("no webgl2");
      full ||= mesh(g, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
      return { draw, put: program(g, FULL, HEAD + world(id)) as Put, show: model.show, glass: name === "drop" };
    });
    made.set(id, m);
  }
  return m;
}

export interface Look {
  sec: number;
  /** Where the hand is, -1 to 1 each way, and how much it is there. */
  hand: [number, number];
  on: number;
  night: number;
}
/** Draws one moment of a cell. */
export async function paintTile(id: string, to: HTMLCanvasElement, { sec, hand, on, night }: Look) {
  const { draw, put, show, glass } = await ready(id);
  const [, idle, stand] = tiles[id]!;
  const [w, h] = [to.width, to.height];
  if (gl!.width !== w || gl!.height !== h) (gl!.width = w), (gl!.height = h);
  const p: Pose = { ...show, up: 0, ...idle?.((sec / 5) % 1) };
  const s = stand ?? {};
  const asp = w / h;
  const under = (g: WebGL2RenderingContext) => {
    g.disable(g.BLEND);
    put({ u_size: [w, h], u_sec: sec, u_hand: [hand[0] * asp, -hand[1]], u_on: on, u_night: night, u_open: on * 0.62, u_seed: 3 });
    full!.draw();
    if (!glass) return;
    shot ||= g.createTexture();
    g.bindTexture(g.TEXTURE_2D, shot);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
    g.copyTexImage2D(g.TEXTURE_2D, 0, g.RGBA, 0, 0, w, h, 0);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR);
    return shot!;
  };
  const face = hand[0] * on;
  if (!draw({ ...p, ...("floor" in s ? { floor: s.floor } : {}), x: s.x ?? 0, up: (p.up ?? 0) + (s.up ?? 0), big: s.big ?? 1.2, yaw: (p.yaw ?? 0) + (s.yaw ?? 0) + face * 0.6, pitch: (p.pitch ?? 0) + (s.pitch ?? 0) + hand[1] * on * 0.28, sec: 4 + sec, under })) return false;
  to.getContext("2d")!.drawImage(gl!, 0, 0);
  return true;
}

// ---- who gets drawn, and when. the one under the hand every frame, the rest in turn, all of them as sharp as the machine can keep up with
interface Cell { id: string; el: HTMLElement; canvas: HTMLCanvasElement; seen: boolean; hot: boolean; want: [number, number]; hand: [number, number]; on: number; live: (on: boolean) => void; ok: boolean }
const cells = new Set<Cell>();
let busy = false;
let sec = 0;
let sharp = 1;
let slow = 16;
let night = 0;
let halt = () => false;
export const stopWhen = (f: () => boolean) => void (halt = f);

async function turn() {
  if (busy) return;
  busy = true;
  let last = performance.now();
  let n = 0;
  sec = 0;
  while (cells.size) {
    const now = await new Promise<number>(requestAnimationFrame);
    const gap = now - last;
    last = now;
    if (halt()) break;
    const list = [...cells].filter((c) => c.seen && c.ok);
    if (!list.length) break;
    const dt = Math.min(0.05, gap / 1000);
    sec += dt;
    if (++n > 20 && gap < 200) slow += (gap - slow) * 0.04;
    if (n > 60 && slow > 24 && sharp > 0.5) (sharp -= 0.15), (n = 21), (slow = 16);
    night = document.documentElement.classList.contains("dark") ? 1 : 0;
    const half = n % 2;
    for (const [i, c] of list.entries()) {
      const k = 1 - Math.exp(-dt * 9);
      c.on += ((c.hot ? 1 : 0) - c.on) * k;
      if (c.on < 0.002) c.on = 0;
      c.hand = [c.hand[0] + (c.want[0] - c.hand[0]) * k * 1.6, c.hand[1] + (c.want[1] - c.hand[1]) * k * 1.6];
      if (!c.on && i % 2 !== half) continue;
      const w = Math.round(c.el.clientWidth * Math.min(2, devicePixelRatio) * sharp * 0.8);
      const h = Math.round((w * c.el.clientHeight) / c.el.clientWidth);
      if (Math.abs(c.canvas.width - w) > 2) (c.canvas.width = w), (c.canvas.height = h);
      try {
        if (!(await paintTile(c.id, c.canvas, { sec, hand: c.hand, on: c.on, night }))) c.ok = false;
        else c.live(true);
      } catch (e) {
        console.warn("[themequake]", c.id, e);
        c.ok = false;
      }
    }
  }
  for (const c of cells) c.live(false), (c.on = 0);
  busy = false;
  // it stopped for an effect: carry on once that is over
  if (halt()) wait();
}
let timer = 0;
function wait() {
  clearInterval(timer);
  timer = window.setInterval(() => !halt() && (clearInterval(timer), turn()), 120);
}

/** Keeps a cell alive while it is on screen. */
export function keep(id: string, el: HTMLElement, canvas: HTMLCanvasElement, live: (on: boolean) => void) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return { hot() {}, at() {}, free() {} };
  const c: Cell = { id, el, canvas, seen: false, hot: false, want: [0, 0], hand: [0, 0], on: 0, live, ok: true };
  cells.add(c);
  const near = new IntersectionObserver(([i]) => i?.isIntersecting && (near.disconnect(), ready(id).catch(() => (c.ok = false))), { rootMargin: "50% 0px" });
  const seen = new IntersectionObserver(([i]) => {
    c.seen = !!i?.isIntersecting;
    if (c.seen) turn();
    else c.live(false);
  });
  near.observe(el);
  seen.observe(el);
  return {
    hot(on: boolean) {
      if (on && !c.on) c.hand = c.want;
      c.hot = on;
    },
    at: (x: number, y: number) => (c.want = [x, y]),
    free: () => (cells.delete(c), near.disconnect(), seen.disconnect()),
  };
}
