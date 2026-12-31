// the site's own theme switch: every element with data-switch, playing whichever effect is loaded
import { tick } from "svelte";
import { afterdark, type Made, type Place, type Switch } from "$afterdark/index.js";
import { effects } from "./effects";

let live: Switch | null = null;
let asked: Made | null = null;

class Lights {
  loaded = $state(effects[0]!.id);

  start() {
    const first = effects.find((e) => e.id === this.loaded) ?? effects[0]!;
    live = afterdark("[data-switch]", { effect: asked ?? first.fx() });
    return () => {
      live?.destroy();
      live = null;
    };
  }
  load(id: string, made?: Made) {
    const e = effects.find((x) => x.id === id);
    if (!e) return;
    this.loaded = id;
    asked = made ?? e.fx();
    live?.use(asked);
  }
  async play(from?: Place, el?: Element) {
    // the page shows which effect is loaded: let that land before its picture is taken
    await tick();
    await new Promise((f) => setTimeout(f));
    return live?.play(from, el);
  }
}
export const lights = new Lights();
