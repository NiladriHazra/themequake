// the one effect that has the page, and the hand on it. the dock, the panel and every strip on the site talk to this
import { goto, replaceState } from "$app/navigation";
import { hand, isDark, type Hand, type Setting } from "$afterdark/index.js";
import { calm, paint, root, site } from "$afterdark/core/page.js";
import { effects, find, type Entry } from "./effects";

export type Spot = [number, number];
type Opts = Record<string, Setting>;
type Snap = { opts: Opts; from: Spot | null };

class Stage {
  id = $state(effects[0]!.id);
  opts = $state.raw<Opts>({ ...effects[0]!.fx.defaults });
  from = $state.raw<Spot | null>(null);
  /** How dark it is: 0 is day, 1 is night, anything between is mid effect. */
  x = $state(0);
  held = $state(false);
  running = $state(false);
  loop = $state(false);
  panel = $state(false);
  studio = $state(false);
  past = $state.raw<Snap[]>([]);
  ahead = $state.raw<Snap[]>([]);
  e: Entry = $derived(find(this.id) ?? effects[0]!);

  #hand: Hand | null = null;
  #last: Snap = { opts: this.opts, from: null };
  #settle = 0;
  #again = 0;

  start() {
    site.button = "[data-switch]";
    this.x = isDark() ? 1 : 0;
    this.#hand = hand(this.#made(), {
      flip: (dark) => this.#flip(dark),
      onmove: (t, toDark, held) => {
        this.held = held;
        if (!held) this.running = false;
        this.x = held ? (toDark ? t : 1 - t) : isDark() ? 1 : 0;
      },
    });
    this.#warm();
    return () => {
      clearTimeout(this.#again);
      this.#hand?.drop();
    };
  }
  #made = () => this.e.fx(this.opts);
  #flip(dark: boolean) {
    paint(root(), dark);
    this.x = dark ? 1 : 0;
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }
  #warm = () => !calm() && this.#made().warm().catch(() => {});

  /** Plays it, stops it, or turns it round when a switch is hit while it runs. */
  async play(el?: Element | null, from?: Spot) {
    clearTimeout(this.#again);
    if (calm() || !this.#hand) return this.#flip(!isDark());
    if (this.running) return this.#hand.turn();
    this.running = true;
    await this.#hand.run(1, { el, from: from ?? this.from });
    if (this.loop) this.#again = window.setTimeout(() => this.loop && !this.held && this.play(), 900);
  }
  /** Lets go: on to the end past half way, back if not. */
  release() {
    if (!this.held || !this.#hand) return;
    const t = this.#hand.toDark ? this.x : 1 - this.x;
    this.running = true;
    this.#hand.run(t > 0.35 ? 1 : -1);
  }
  toggle() {
    if (this.running) return this.stop();
    this.play();
  }
  stop() {
    clearTimeout(this.#again);
    this.loop = false;
    this.running = false;
    this.to(this.x);
  }
  /** Holds the page at x, where 0 is day and 1 is night. */
  to(x: number, from?: Spot) {
    clearTimeout(this.#again);
    if (calm() || !this.#hand) return (x > 0.5) !== isDark() ? this.#flip(x > 0.5) : undefined;
    this.running = false;
    this.#hand.to(this.#hand.toDark ? x : 1 - x, { from: from ?? this.from, glide: true });
  }
  drop() {
    if (this.held && this.#hand) (this.running = true), this.#hand.run(-1);
  }

  load(id: string, opts?: Opts, from: Spot | null = null) {
    const e = find(id);
    if (!e) return;
    if (id !== this.id || opts) {
      this.id = id;
      this.opts = { ...e.fx.defaults, ...opts };
      this.from = from;
      this.past = this.ahead = [];
      this.#last = { opts: this.opts, from };
    }
    this.#hand?.use(this.#made());
    this.#warm();
  }
  /** Picks an effect and shows it straight away. */
  async pick(id: string) {
    if (this.studio) await goto(`/studio/${id}`, { noScroll: true, keepFocus: true });
    this.load(id);
    if (!this.held) this.play();
  }

  /** Nothing is held yet: bring the page to the moment that shows a change best. */
  #show() {
    if (this.held || calm()) return;
    const best = (this.e.fx() as { fx: { mirror?: boolean } }).fx.mirror && isDark() ? 1 - this.e.best : this.e.best;
    this.to(isDark() ? 1 - best : best);
  }
  #changed(show = true) {
    this.#hand?.use(this.#made());
    if (show) this.#show();
    clearTimeout(this.#settle);
    this.#settle = window.setTimeout(() => this.#keep(), 320);
  }
  #keep() {
    const now = { opts: this.opts, from: this.from };
    if (JSON.stringify(now) === JSON.stringify(this.#last)) return;
    this.past = [...this.past.slice(-60), this.#last];
    this.ahead = [];
    this.#last = now;
    this.#save();
    this.#warm();
  }
  set(key: string, v: Setting) {
    this.opts = { ...this.opts, [key]: v };
    this.#changed();
  }
  look(set: Opts) {
    this.opts = { ...this.e.fx.defaults, speed: this.opts.speed ?? 1, ...set };
    this.#changed();
  }
  begin(from: Spot | null) {
    this.from = from;
    this.#hand?.move(from);
    this.#changed();
  }
  back(by: 1 | -1) {
    const [take, give] = by < 0 ? [this.past, this.ahead] : [this.ahead, this.past];
    const to = take.at(-1);
    if (!to) return;
    const rest = take.slice(0, -1);
    const more = [...give, this.#last];
    this.past = by < 0 ? rest : more;
    this.ahead = by < 0 ? more : rest;
    this.#last = to;
    this.opts = to.opts;
    this.from = to.from;
    this.#hand?.move(to.from);
    this.#hand?.use(this.#made());
    this.#show();
    this.#save();
  }
  dice() {
    const next: Opts = { speed: this.opts.speed ?? 1 };
    for (const [key, c] of Object.entries(this.e.fx.controls)) {
      if (c.type === "color") {
        const h = Math.random() * 360;
        const l = 0.35 + Math.random() * 0.4;
        const ch = (n: number) => { const k = (n + h / 30) % 12; return Math.round((l - 0.85 * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0"); };
        next[key] = `#${ch(0)}${ch(8)}${ch(4)}`;
      } else {
        const { min = 0, max = 1, step = 0.01 } = c;
        // close to how it was made more often than not
        const v = Number(c.value) + (Math.random() + Math.random() - 1) * (max - min) * 0.6;
        next[key] = +Math.min(max, Math.max(min, Math.round(v / step) * step)).toFixed(3);
      }
    }
    this.look(next);
  }

  /** The link carries what you changed. */
  #save() {
    if (!this.studio) return;
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(this.opts)) if (v !== this.e.fx.defaults[k]) p.set(k, String(v));
    if (this.from) p.set("at", this.from.join());
    replaceState(`${location.pathname}${p.size ? `#${p}` : ""}`, {});
  }
  /** Reads a studio link back. */
  read(id: string) {
    const e = find(id);
    if (!e || location.hash.length < 2) return this.load(id);
    const opts: Opts = {};
    let from: Spot | null = null;
    for (const [k, v] of new URLSearchParams(location.hash.slice(1))) {
      const c = k === "speed" ? { type: undefined, min: 0.25, max: 3 } : e.fx.controls[k];
      if (k === "at") {
        const [x = -1, y = -1] = v.split(",").map(Number);
        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) from = [x, y];
      } else if (c?.type === "color") {
        if (/^#[0-9a-f]{6}$/i.test(v)) opts[k] = v;
      } else if (c && Number.isFinite(+v)) opts[k] = Math.min(c.max ?? 1, Math.max(c.min ?? 0, +v));
    }
    this.load(id, opts, from);
  }
}
export const stage = new Stage();
