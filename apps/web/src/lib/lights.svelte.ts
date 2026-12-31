// the site's own theme switch: every element with data-switch, playing whichever effect is loaded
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
  play(from?: Place, el?: Element) {
    return live?.play(from, el);
  }
}
export const lights = new Lights();
