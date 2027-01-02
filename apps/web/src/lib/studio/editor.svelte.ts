// the effect on the bench. it owns the moment you are looking at, the settings, and everything that gets drawn:
// the big picture, the film strip, and the small pictures that show what a setting does
import { replaceState } from "$app/navigation";
import { scene, type Control, type Film, type Setting } from "$themequake/index.js";
import { picture, stage as kit } from "$themequake/core/gl.js";
import { heat, rested, sow, watch, work } from "$themequake/core/show.js";
import { hold as pause } from "$themequake/core/queue.js";
import { calm } from "$themequake/core/page.js";
import { surfaces } from "$themequake/core/words.js";
import { effects, find, type Entry } from "$lib/effects";
import { draw, sizes, type Device, type PageId } from "./pages";

type Opts = Record<string, Setting>;
type Spot = [number, number];
interface Kept {
  opts: Opts;
  from: Spot | null;
}
interface Set {
  pics: HTMLCanvasElement[];
  tex: WebGLTexture[];
  rgb: number[][];
  words: Awaited<ReturnType<typeof draw>>["words"];
  button: Spot;
  w: number;
  h: number;
  dpr: number;
}
export const SPEED: Control = { label: "Speed", hint: "2 is twice as fast. It changes how long the whole thing takes.", min: 0.25, max: 3, step: 0.05, value: 1, unit: "×", ends: ["Half the speed", "Twice as fast"], move: [0, 1] };
/** How long the page rests between one theme and the other. */
const REST = 0.55;
const sat = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export class Editor {
  id = $state(effects[0]!.id);
  opts = $state.raw<Opts>({ ...effects[0]!.fx.defaults });
  /** Where it starts, 0 to 1 across the page. The button of the page when empty. */
  from = $state.raw<Spot | null>(null);
  page = $state<PageId>("launch");
  device = $state<Device>("desktop");
  /** Where in the round trip: 0 to 1 goes dark, 1 to 2 comes back. */
  x = $state(0);
  playing = $state(false);
  loop = $state(true);
  /** Slow motion, only for looking. */
  slow = $state(1);
  /** It has arrived, and rests there: x is already where the other direction begins. */
  ended = $state(false);
  /** The film strip is in a hand: nothing else gets drawn until it lets go. */
  scrubbing = false;
  ready = $state(false);
  /** This effect is being got ready. The page it is tried on stands there meanwhile. */
  waiting = $state(true);
  broken = $state(false);
  /** There is something to look at. */
  shown = $state(false);
  past = $state.raw<Kept[]>([]);
  ahead = $state.raw<Kept[]>([]);
  button = $state.raw<Spot>([0.9, 0.06]);
  /** Goes up whenever the small pictures no longer tell the truth. */
  fresh = $state(0);

  e: Entry = $derived(find(this.id) ?? effects[0]!);
  seconds = $derived(this.e.fx.seconds / Number(this.opts.speed ?? 1));
  spot: Spot = $derived(this.from ?? this.button);
  changed = $derived(Object.entries(this.opts).filter(([k, v]) => v !== this.e.fx.defaults[k]).length + (this.from ? 1 : 0));

  #canvas: CanvasRenderingContext2D | null = null;
  #set: Set | null = null;
  #films: (Film | null)[] = [null, null];
  #built = [-1, -1];
  #version = 0;
  #making = [false, false];
  #dirty = true;
  /** The setting that is explained in the panel itself, where there is no pointer to hover with. */
  told = $state("");
  /** When the last moving picture was drawn. 0 once a full-size one has taken its place. */
  #rough = 0;
  #goal: number | null = null;
  #rest = 0;
  #last = 0;
  #raf = 0;
  #jobs = new Map<string, () => Promise<void>>();
  #working = false;
  #kept: Kept = { opts: this.opts, from: null };
  #settle = 0;
  #wide = 0;
  #shots = 0;
  #strips: (Film | null)[] = [null, null];
  #turns = [0, 0];
  #drawn = new WeakMap<HTMLCanvasElement, string>();
  #scratch: CanvasRenderingContext2D | null = null;
  #resume = false;
  #gone = false;
  /** Small pictures that move, as long as they are looked at. */
  #reels = new Map<string, (now: number) => void>();
  #reeled = 0;
  #start = 0;
  #busy = 0;
  #touched = 0;
  /** Effects that may be opened next, most likely first. They are got ready while nothing moves. */
  #next: string[] = [];
  #warm = new Set<string>();
  #warming = false;
  #hand = 0;
  /** A hand is on a setting. What it does until it lets go is one step to undo. */
  #held = false;

  start(canvas: HTMLCanvasElement) {
    this.#gone = false;
    this.#canvas = canvas.getContext("2d", { alpha: false });
    this.#scratch = document.createElement("canvas").getContext("2d", { alpha: false });
    this.#last = performance.now();
    this.#raf = requestAnimationFrame(this.#tick);
    const go = pause(() => !this.#quiet());
    const hand = () => (this.#hand = performance.now());
    for (const k of ["pointermove", "pointerdown", "keydown", "wheel"]) addEventListener(k, hand, { passive: true, capture: true });
    return () => {
      go();
      for (const k of ["pointermove", "pointerdown", "keydown", "wheel"]) removeEventListener(k, hand, { capture: true });
      this.#gone = true;
      cancelAnimationFrame(this.#raf);
      clearTimeout(this.#settle);
      this.#jobs.clear();
      this.#reels.clear();
      for (const f of [...this.#films, ...this.#strips]) f?.free();
      this.#strips = [null, null];
      this.#films = [null, null];
      this.#built = [-1, -1];
      if (this.#set) for (const t of this.#set.tex) kit().gl.deleteTexture(t);
      this.#set = null;
      this.#shots++;
    };
  }

  /** The picture is this many css pixels wide now. */
  async size(wide: number) {
    this.#wide = wide;
    const turn = ++this.#shots;
    const [w, h] = sizes[this.device];
    // never more than about two and a half million pixels: past that nobody sees it, and every frame pays for it
    const dpr = Math.min((wide * Math.min(devicePixelRatio || 1, 2)) / w, Math.sqrt(2.5e6 / (w * h)));
    const shot = await draw(this.page, this.device, dpr);
    if (turn !== this.#shots) return;
    if (!this.ready) this.#page(shot.pics[0]);
    try {
      const { gl } = kit();
      const was = this.#set?.tex;
      this.#set = { pics: shot.pics, tex: shot.pics.map((p, i) => picture(gl, p, was?.[i])), rgb: shot.rgb, words: surfaces(shot.words, shot.pics, w, h), button: shot.button, w, h, dpr };
      this.button = [shot.button[0] / w, shot.button[1] / h];
      this.#renew();
    } catch (err) {
      // no webgl here: the page itself is still worth showing
      console.warn("[themequake]", err);
      this.broken = true;
    }
  }
  /** The plain page, before there is an effect to draw and where there never will be. */
  #page(pic: HTMLCanvasElement) {
    const c = this.#canvas!;
    c.canvas.width = pic.width;
    c.canvas.height = pic.height;
    c.drawImage(pic, 0, 0);
    this.shown = true;
  }
  show(page: PageId, device: Device) {
    this.page = page;
    this.device = device;
  }

  /** Nothing moves that a busy graphics card could hold up: it stands still, or has just arrived and rests. And no hand is on its way. */
  #quiet() {
    if (this.waiting || this.scrubbing || this.#held || this.#goal !== null || this.#start || this.#reels.size) return false;
    if (performance.now() - this.#hand < 450) return false;
    return !this.playing || (this.ended && this.#rest > REST * 0.5);
  }
  /** Somebody looks at this effect in the list: its shaders are built beside the page, so a click has less to wait for. */
  eye(id: string) {
    const e = find(id);
    if (!e || id === this.id) return;
    sow(e.fx()).catch(() => {});
    this.#soon([id]);
  }
  /** The ones around it in the list are the likely next ones. */
  #soon(first: string[] = []) {
    const at = effects.findIndex((e) => e.id === this.id);
    this.#next = [...new Set([...first, ...[1, 2, -1, 3].map((n) => effects[at + n]?.id ?? "")])].filter((id) => id && id !== this.id);
    if (!this.#warming) void this.#ahead();
  }
  async #ahead() {
    this.#warming = true;
    for (let id; !this.#gone && (id = this.#next.find((n) => !this.#warm.has(n))); ) {
      while (!this.#gone && !this.#quiet()) await new Promise((r) => setTimeout(r, 60));
      const now = id;
      if (this.#gone || this.#next.find((n) => !this.#warm.has(n)) !== now) continue;
      try {
        // another one is wanted more: this one goes on from there later
        if (await heat(find(now)!.fx(), () => this.#gone || this.#next.find((n) => !this.#warm.has(n)) !== now)) this.#warm.add(now);
      } catch {
        // it says what is wrong when it is opened
        this.#warm.add(now);
      }
    }
    this.#warming = false;
  }

  #renew() {
    this.#version++;
    this.#touched = performance.now();
    clearTimeout(this.#settle);
    this.#settle = window.setTimeout(() => this.#keep(), 260);
  }
  /** One direction of the effect, with the settings of this moment. */
  async #make(half: 0 | 1) {
    const set = this.#set;
    if (!set || this.#making[half] || this.#built[half] === this.#version) return;
    this.#making[half] = true;
    const version = this.#version;
    const { id } = this;
    const other = () => this.#gone || this.id !== id;
    try {
      const film = await this.#film(half, this.opts, set.dpr);
      // the first look is small and unseen, so the one that counts is not late
      if (!other() && !work(id).known) await film.warm(other);
      if (other()) return film.free();
      if (this.waiting) {
        this.waiting = false;
        this.#warm.add(id);
        this.#soon();
      }
      this.#films[half]?.free();
      this.#films[half] = film;
      this.#built[half] = version;
      this.#dirty = true;
      if (!this.ready) {
        this.ready = true;
        // it starts once the small pictures are there, or after a moment if this computer is slow
        this.#start = performance.now();
      }
    } catch (err) {
      if (other()) return;
      console.warn("[themequake]", err);
      this.waiting = false;
      this.#built[half] = version;
      this.broken = true;
    } finally {
      this.#making[half] = false;
    }
  }
  #film(half: 0 | 1, opts: Opts, dpr: number, loose = false) {
    const set = this.#set!;
    const made = this.e.fx(opts);
    return scene(made.fx, made.opts, { tex: set.tex, rgb: set.rgb, w: set.w, h: set.h, dpr, words: set.words, origin: [this.spot[0] * set.w, this.spot[1] * set.h], toDark: half === 0, loose });
  }

  #tick = (time: number) => {
    if (this.#gone) return;
    this.#raf = requestAnimationFrame(this.#tick);
    const real = (time - this.#last) / 1000;
    const dt = sat(real, 0, 0.034);
    this.#last = time;
    if (!this.#set || this.broken) return;
    const half = this.x >= 1 ? 1 : 0;
    void this.#make(half);
    if (this.#start && ((time - this.#start > 250 && !this.#jobs.size && !this.#working) || time - this.#start > 900)) {
      this.#start = 0;
      if (!calm()) this.playing = true;
    }

    if (this.#goal !== null) {
      const next = this.x + (this.#goal - this.x) * (1 - Math.exp(-dt * 11));
      this.x = Math.abs(this.#goal - next) < 0.0015 ? this.#goal : next;
      if (this.x === this.#goal) this.#goal = null;
      this.#dirty = true;
    } else if (this.playing && this.#built[half]! >= 0) {
      if (this.#rest > 0) this.#rest -= dt * this.slow;
      else {
        this.ended = false;
        const next = this.x + (dt * this.slow) / this.seconds;
        if (next >= half + 1) {
          // the theme has changed. rest there, then go on or stop
          this.x = half ? 0 : 1;
          this.#rest = REST;
          this.ended = true;
          if (!this.loop) this.stop();
          rested(work(this.id));
        } else {
          this.x = next;
          if (this.slow === 1) watch(work(this.id), real);
        }
        this.#dirty = true;
      }
    }
    const now = this.x >= 1 ? 1 : 0;
    const film = this.#films[now];
    // what stands still is drawn once more at full size, however small this computer needs it while it moves
    const sharp = !this.#dirty && !this.playing && this.#rough > 0 && time - this.#rough > 140;
    if (film && (this.#dirty || sharp)) {
      this.#dirty = false;
      this.#rough = sharp ? 0 : time;
      const mine = work(this.id);
      const { step } = mine;
      if (sharp) mine.step = 0;
      const t = this.x - now;
      // the shutter is open as long as it would be on the real page, so a still shows what you will see
      film(t, t * this.seconds, 1 / 120 / this.seconds);
      film.onto(this.#canvas!);
      mine.step = step;
    }
    // the other way is made while nobody is waiting for it, and small pictures only when there is time to spare
    // a setting under a hand has the graphics card to itself: the small pictures follow when it stands still
    if (!this.scrubbing && !(this.#held && time - this.#touched < 160) && (real < 0.024 || this.#start || time - this.#busy > 90)) {
      this.#busy = time;
      if (this.#built[half] === this.#version && this.#built[1 - half] !== this.#version) void this.#make((1 - half) as 0 | 1);
      else if (this.#built[half]! >= 0) this.#work();
    }
    // thirty times a second is enough for something this small
    if (this.#reels.size && time - this.#reeled > 30) {
      this.#reeled = time;
      for (const draw of this.#reels.values()) draw(time);
    }
  };
  #work() {
    if (this.#working) return;
    const next = this.#jobs.entries().next().value;
    if (!next) return;
    this.#jobs.delete(next[0]);
    this.#working = true;
    next[1]()
      .catch((err) => console.warn("[themequake]", err))
      .finally(() => (this.#working = false));
  }

  /** Draws the strip: every chapter a piece of film with whole pictures in it, one picture each time there is room. */
  strip(half: 0 | 1, to: HTMLCanvasElement, parts: { from: number; to: number; count: number }[], gap: number, round: number) {
    const key = `strip ${half}`;
    for (const k of [...this.#jobs.keys()]) if (k.startsWith(key)) this.#jobs.delete(k);
    if (!this.#set) return;
    const { w, h } = this.#set;
    const c = to.getContext("2d")!;
    const all = to.width;
    const shape = new Path2D();
    for (const p of parts) shape.roundRect(p.from * all + gap / 2, 0, (p.to - p.from) * all - gap, to.height, round);
    const cells = parts.flatMap((p) => Array.from({ length: p.count }, (_, i) => [p.from + ((p.to - p.from) * i) / p.count, p.from + ((p.to - p.from) * (i + 1)) / p.count] as const));
    const put = (pic: HTMLCanvasElement, [a, b]: readonly [number, number]) => {
      const [x, end] = [Math.round(a * all), Math.round(b * all)];
      const k = Math.max((end - x) / pic.width, to.height / pic.height);
      const cut = [(end - x) / k, to.height / k] as const;
      c.save();
      c.clip(shape);
      c.drawImage(pic, (pic.width - cut[0]) / 2, (pic.height - cut[1]) / 2, ...cut, x, 0, end - x, to.height);
      c.restore();
    };
    const dpr = Math.max(to.height / h, ...cells.map(([a, b]) => ((b - a) * all) / w));
    this.#strips[half]?.free();
    this.#strips[half] = null;
    // never an empty strip: until the real moments are drawn it goes from the one page to the other
    const like = `${this.id} ${all} ${cells.length}`;
    if (this.#drawn.get(to) !== like) {
      this.#drawn.set(to, like);
      c.clearRect(0, 0, all, to.height);
      for (const at of cells) put(this.#set.pics[(at[0] + at[1] < 1 ? 0 : 1) ^ half]!, at);
    }
    const turn = ++this.#turns[half]!;
    cells.forEach((at, i) =>
      this.#jobs.set(`${key} ${i}`, async () => {
        let film = this.#strips[half];
        if (!film) {
          film = await this.#film(half, this.opts, dpr, true);
          // asked for again in the meantime
          if (turn !== this.#turns[half] || this.#gone) return film.free();
          this.#strips[half] = film;
        }
        const t = (at[0] + at[1]) / 2;
        film(t, t * this.seconds, 1 / 120 / this.seconds);
        film.onto(this.#scratch!);
        put(this.#scratch!.canvas, at);
        if (i === cells.length - 1) film.free(), (this.#strips[half] = null);
      }),
    );
  }
  /** One small picture of a moment with a few other settings, closer by when there is little to see from afar. */
  glance(key: string, to: HTMLCanvasElement, set: Opts, t: number, done: () => void, near = 1, eye: Spot = [0.5, 0.5], move?: Spot) {
    this.#jobs.delete(key);
    let over = false;
    let end = () => {};
    this.#jobs.set(key, async () => {
      if (!this.#set) return;
      const film = await this.#film(0, { ...this.opts, ...set }, (to.width * near) / this.#set.w, true);
      const seconds = this.e.fx.seconds / Number(set.speed ?? this.opts.speed ?? 1);
      const draw = (t: number) => {
        if (!this.#set) return;
        film(t, t * seconds, 1 / 120 / seconds);
        const c = to.getContext("2d")!;
        if (near === 1) film.onto(c);
        else {
          film.onto(this.#scratch!);
          const all = this.#scratch!.canvas;
          const [w, h] = [all.width / near, all.height / near];
          c.drawImage(all, sat(eye[0] * all.width - w / 2, 0, all.width - w), sat(eye[1] * all.height - h / 2, 0, all.height - h), w, h, 0, 0, to.width, to.height);
        }
      };
      if (over || !move || calm()) {
        draw(t);
        film.free();
      } else {
        const [a, b] = move;
        draw(a);
        // both of a pair run on the same clock, a little slower than life when the moment is short, and rest at the end
        const long = (b - a) * seconds * Math.max(1, 1.2 / ((b - a) * seconds));
        this.#reels.set(key, (now) => draw(a + (b - a) * Math.min(1, ((now / 1000) % (long + 0.45)) / long)));
        end = () => {
          this.#reels.delete(key);
          film.free();
        };
      }
      done();
    });
    return () => {
      over = true;
      this.#jobs.delete(key);
      end();
      end = () => {};
    };
  }
  play() {
    if (this.broken) return;
    this.#goal = null;
    this.#resume = false;
    this.#rest = 0;
    this.ended = false;
    this.playing = true;
  }
  stop() {
    this.#start = 0;
    this.playing = false;
    this.#resume = false;
  }
  toggle = () => (this.playing ? this.stop() : this.play());
  /** To this moment at once, as under a finger. */
  to(x: number, glide = false) {
    this.stop();
    this.ended = false;
    if (glide) this.#goal = sat(x, 0, 1.9999);
    else (this.#goal = null), (this.x = sat(x, 0, 1.9999));
    this.#dirty = true;
  }
  /** One frame on or back. */
  nudge = (by: number) => this.to((this.x + by / 60 / this.seconds + 2) % 2);
  /** A hand is on this setting: go to the moment where it shows, and carry on afterwards. */
  hold(c: Control) {
    this.#held = true;
    const go = this.playing || this.#resume;
    const half = this.x >= 1 ? 1 : 0;
    if (c === SPEED) return;
    const at = c.at ?? this.e.best;
    // a mirrored effect comes back by running the other way
    this.to(half + (half && (this.e.fx() as { fx: { mirror?: boolean } }).fx.mirror ? 1 - at : at), true);
    this.#resume = go;
  }
  letGo() {
    this.#held = false;
    clearTimeout(this.#settle);
    this.#settle = window.setTimeout(() => this.#keep(), 260);
    if (this.#resume) window.setTimeout(() => this.#resume && this.play(), 500);
  }

  load(id: string, opts: Opts = {}, from: Spot | null = null) {
    const e = find(id);
    if (!e) return;
    this.id = id;
    this.told = "";
    this.opts = { ...e.fx.defaults, ...opts };
    this.from = from;
    this.past = this.ahead = [];
    this.#kept = { opts: this.opts, from };
    this.x = 0;
    this.ended = false;
    this.#rest = 0.25;
    this.#goal = null;
    this.#start = 0;
    this.#jobs.clear();
    // what it was before does not play on under another name: the page stands there until the new one is ready
    for (const f of this.#films) f?.free();
    this.#films = [null, null];
    this.#built = [-1, -1];
    this.#rough = 0;
    this.waiting = true;
    if (this.#set && this.#canvas) this.#page(this.#set.pics[0]!);
    // its shaders are built while the page is still being drawn
    sow(e.fx()).catch(() => {});
    if (this.ready && !calm()) this.playing = true;
    this.#renew();
  }
  #keep() {
    if (this.#held) return void this.fresh++;
    const now = { opts: this.opts, from: this.from };
    if (JSON.stringify(now) !== JSON.stringify(this.#kept)) {
      this.past = [...this.past.slice(-80), this.#kept];
      this.ahead = [];
      this.#kept = now;
    }
    this.fresh++;
    this.#save();
  }
  set(key: string, v: Setting) {
    this.opts = { ...this.opts, [key]: v };
    this.#renew();
  }
  put(from: Spot | null) {
    // as many digits as the code will have
    this.from = from && (from.map((v) => +sat(v).toFixed(2)) as Spot);
    this.#renew();
  }
  look(set: Opts) {
    this.opts = { ...this.e.fx.defaults, speed: this.opts.speed ?? 1, ...set };
    this.#renew();
  }
  reset(keys: string[]) {
    this.opts = { ...this.opts, ...Object.fromEntries(keys.map((k) => [k, this.e.fx.defaults[k]!])) };
    this.#renew();
  }
  back(by: 1 | -1) {
    // what was just done counts too, also when it is taken back at once
    clearTimeout(this.#settle);
    this.#keep();
    const [take, give] = by < 0 ? [this.past, this.ahead] : [this.ahead, this.past];
    const to = take.at(-1);
    if (!to) return;
    const rest = take.slice(0, -1);
    const more = [...give, this.#kept];
    this.past = by < 0 ? rest : more;
    this.ahead = by < 0 ? more : rest;
    this.#kept = to;
    this.opts = to.opts;
    this.from = to.from;
    this.#renew();
  }
  dice() {
    const next: Opts = {};
    for (const [key, c] of Object.entries(this.e.fx.controls)) {
      const { min = 0, max = 1, step = 0.01 } = c;
      if (c.type === "color") {
        const h = Math.random() * 360;
        const l = 0.45 + Math.random() * 0.35;
        const ch = (n: number) => { const k = (n + h / 30) % 12; return Math.round((l - 0.85 * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0"); };
        next[key] = `#${ch(0)}${ch(8)}${ch(4)}`;
      } else if (c.type === "choice") next[key] = c.choices![Math.floor(Math.random() * c.choices!.length)]!;
      else if (c.type === "seed") next[key] = min + Math.floor(Math.random() * (max - min + 1));
      else {
        // close to how it was made more often than not
        const v = Number(c.value) + (Math.random() + Math.random() - 1) * (max - min) * 0.55;
        next[key] = +Math.min(max, Math.max(min, Math.round(v / step) * step)).toFixed(3);
      }
    }
    this.look(next);
    this.x = this.x >= 1 ? 1 : 0;
    if (!calm()) this.play();
  }

  /** The address carries what you changed, so it can be sent to somebody. */
  #save() {
    if (this.#gone) return;
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(this.opts)) if (v !== this.e.fx.defaults[k]) p.set(k, String(v));
    if (this.from) p.set("from", this.from.join(","));
    const q = String(p);
    replaceState(`/studio/${this.id}${q ? `#${q}` : ""}`, {});
  }
  /** Opens an effect the way such an address says. */
  read(id: string, hash: string) {
    const e = find(id);
    if (!e) return;
    const opts: Opts = {};
    let from: Spot | null = null;
    for (const [k, v] of new URLSearchParams(hash.replace(/^#/, ""))) {
      if (k === "from") {
        const at = v.split(",").map(Number);
        if (at.length === 2 && at.every((n) => n >= 0 && n <= 1)) from = at as Spot;
        continue;
      }
      const c = k === "speed" ? SPEED : e.fx.controls[k];
      if (!c || !v) continue;
      if (c.type === "color") /^#[0-9a-f]{6}$/i.test(v) && (opts[k] = v);
      else if (c.type === "choice") c.choices!.includes(v) && (opts[k] = v);
      else if (Number.isFinite(+v)) opts[k] = sat(+v, c.min ?? 0, c.max ?? 1);
    }
    this.load(id, opts, from);
  }
}
