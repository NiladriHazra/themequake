// the one effect that has the page, and the hand on it. every tile, the switch and the panel talk to this
import { replaceState } from "$app/navigation";
import { tick } from "svelte";
import { early, hand, isDark, type Hand, type Setting } from "$themequake/index.js";
import { calm, paint, root, site } from "$themequake/core/page.js";
import { effects, find, type Entry } from "./effects";

export type Spot = [number, number];
type Opts = Record<string, Setting>;

class Stage {
  id = $state(effects[0]!.id);
  opts = $state.raw<Opts>({ ...effects[0]!.fx.defaults });
  /** How dark it is: 0 is day, 1 is night, anything between is mid effect. */
  x = $state(0);
  held = $state(false);
  running = $state(false);
  panel = $state(false);
  past = $state.raw<Opts[]>([]);
  ahead = $state.raw<Opts[]>([]);
  e: Entry = $derived(find(this.id) ?? effects[0]!);

  #hand: Hand | null = null;
  #last: Opts = this.opts;
  #settle = 0;
  #turn = 0;
  #tell: ((dark: boolean) => void) | null = null;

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
    return () => this.#hand?.drop();
  }
  #made = () => this.e.fx(this.opts);
  #flip(dark: boolean) {
    paint(root(), dark);
    this.x = dark ? 1 : 0;
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
    this.#tell?.(dark);
  }
  /** Keeps the ready-made switches and this one in step, whichever is pressed. */
  join(theme: { set(mode: "light" | "dark"): unknown; watch(f: () => void): () => void }) {
    this.#tell = (dark) => void theme.set(dark ? "dark" : "light");
    const end = theme.watch(() => {
      if (!this.held && !this.running) this.x = isDark() ? 1 : 0;
    });
    return () => ((this.#tell = null), end());
  }
  #warm = () => !calm() && this.#made().warm().catch(() => {});

  /** Plays it, stops it, or turns it round when a switch is hit while it runs. */
  async play(el?: Element | null, from?: Spot) {
    if (calm() || !this.#hand) return this.#flip(!isDark());
    if (this.running) return this.#hand.turn();
    this.running = true;
    await this.#hand.run(1, { el, from });
  }
  /** Lets go at x: on to the end if it is far enough, back if not. */
  release(x = this.x) {
    if (!this.#hand?.held) return;
    this.running = true;
    this.#hand.run((this.#hand.toDark ? x : 1 - x) > 0.35 ? 1 : -1);
  }
  toggle() {
    if (this.running) return this.stop();
    this.play();
  }
  stop() {
    this.running = false;
    this.to(this.x);
  }
  /** Holds the page at x, where 0 is day and 1 is night. */
  to(x: number) {
    if (calm() || !this.#hand) return (x > 0.5) !== isDark() ? this.#flip(x > 0.5) : undefined;
    this.running = false;
    this.#hand.to(this.#hand.toDark ? x : 1 - x, { glide: true });
  }
  drop() {
    if (this.held && this.#hand) (this.running = true), this.#hand.run(-1);
  }

  load(id: string, opts?: Opts) {
    const e = find(id);
    if (!e) return;
    if (id !== this.id || opts) {
      this.id = id;
      this.opts = { ...e.fx.defaults, ...opts };
      this.past = this.ahead = [];
      this.#last = this.opts;
    }
    this.#hand?.use(this.#made());
    this.#warm();
  }
  /** The pointer is over it: get its shaders ready so a click starts at once. */
  near(e: Entry) {
    if (!this.running && !this.held && !this.panel && !calm()) e.fx().warm().catch(() => {});
  }
  /** It is on screen, or no longer: what can be seen is got ready in quiet moments. */
  #sight = new Set<Entry>();
  #look = 0;
  sight(e: Entry, yes: boolean) {
    if (yes === this.#sight.has(e)) return;
    yes ? this.#sight.add(e) : this.#sight.delete(e);
    clearTimeout(this.#look);
    this.#look = window.setTimeout(() => calm() || early([...this.#sight].map((s) => s.fx())), 400);
  }
  /** Plays it on this page. With the panel open it is loaded into that instead. */
  async show(id: string, ev: MouseEvent) {
    if (this.panel) return this.tune(id);
    // the same one again turns it round, another one takes over
    if (this.running && id === this.id) return this.play();
    const el = ev.currentTarget as Element;
    const from: Spot | undefined = ev.detail ? [ev.clientX, ev.clientY] : undefined;
    const turn = ++this.#turn;
    if (this.running) await this.#hand?.cut();
    if (turn !== this.#turn) return;
    this.load(id);
    // the page may have taken something out of its picture for this one
    await tick();
    if (turn === this.#turn) this.play(el, from);
  }
  /** Opens it for changes, with the page hanging in the middle of it. */
  tune(id: string) {
    this.load(id);
    this.panel = true;
    this.running = false;
    this.#pose();
    this.#save();
  }
  close() {
    this.panel = false;
    this.drop();
    replaceState(location.pathname, {});
  }

  /** Brings the page to the moment that shows this effect best. */
  #pose() {
    if (calm()) return;
    const dark = this.held && this.#hand ? !this.#hand.toDark : isDark();
    const best = (this.e.fx() as { fx: { mirror?: boolean } }).fx.mirror && dark ? 1 - this.e.best : this.e.best;
    this.to(dark ? 1 - best : best);
  }
  #changed() {
    this.#hand?.use(this.#made());
    if (!this.held) this.#pose();
    clearTimeout(this.#settle);
    this.#settle = window.setTimeout(() => this.#keep(), 320);
  }
  #keep() {
    if (JSON.stringify(this.opts) === JSON.stringify(this.#last)) return;
    this.past = [...this.past.slice(-60), this.#last];
    this.ahead = [];
    this.#last = this.opts;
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
  back(by: 1 | -1) {
    const [take, give] = by < 0 ? [this.past, this.ahead] : [this.ahead, this.past];
    const to = take.at(-1);
    if (!to) return;
    const rest = take.slice(0, -1);
    const more = [...give, this.#last];
    this.past = by < 0 ? rest : more;
    this.ahead = by < 0 ? more : rest;
    this.#last = to;
    this.opts = to;
    this.#hand?.use(this.#made());
    if (!this.held) this.#pose();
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
    if (!this.panel) return;
    const p = new URLSearchParams({ e: this.id });
    for (const [k, v] of Object.entries(this.opts)) if (v !== this.e.fx.defaults[k]) p.set(k, String(v));
    replaceState(`${location.pathname}#${p}`, {});
  }
  /** Reads such a link back. */
  read() {
    const p = new URLSearchParams(location.hash.slice(1));
    const e = find(p.get("e") ?? "");
    if (!e) return;
    const opts: Opts = {};
    for (const [k, v] of p) {
      const c = k === "speed" ? { type: undefined, min: 0.25, max: 3 } : e.fx.controls[k];
      if (c?.type === "color") {
        if (/^#[0-9a-f]{6}$/i.test(v)) opts[k] = v;
      } else if (c && v && Number.isFinite(+v)) opts[k] = Math.min(c.max ?? 1, Math.max(c.min ?? 0, +v));
    }
    this.load(e.id, opts);
    this.panel = true;
    this.#pose();
  }
}
export const stage = new Stage();
