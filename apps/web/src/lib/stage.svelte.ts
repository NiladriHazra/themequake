// the one effect that has the page, and the hand on it. every tile and the switch talk to this
import { goto } from "$app/navigation";
import { tick } from "svelte";
import { hand, isDark, type Hand, type Setting } from "$themequake/index.js";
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
  /** How far the effect that is on is: 0 is the page as it was, 1 is the other theme. */
  far = $state(0);
  running = $state(false);
  e: Entry = $derived(find(this.id) ?? effects[0]!);

  #hand: Hand | null = null;
  #turn = 0;
  #tell: ((dark: boolean) => void) | null = null;

  start() {
    site.button = "[data-switch]";
    this.x = isDark() ? 1 : 0;
    this.#hand = hand(this.#made(), {
      flip: (dark) => this.#flip(dark),
      onmove: (t, toDark, held) => {
        this.held = held;
        this.far = held ? t : 0;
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
    }
    this.#hand?.use(this.#made());
    this.#warm();
  }
  /** The pointer is over it: get its shaders ready so a click starts at once. */
  near(e: Entry) {
    if (!this.running && !this.held && !calm()) e.fx().warm().catch(() => {});
  }
  /** Plays it on this page. */
  async show(id: string, ev: MouseEvent) {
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
  /** Opens it in the editor. */
  tune(id: string) {
    void goto(`/studio/${id}`);
  }
  /** Old links carried the editor on this page. */
  read() {
    const p = new URLSearchParams(location.hash.slice(1));
    const id = p.get("e");
    if (!id || !find(id)) return;
    p.delete("e");
    void goto(`/studio/${id}${p.size ? `#${p}` : ""}`, { replaceState: true });
  }
}
export const stage = new Stage();
