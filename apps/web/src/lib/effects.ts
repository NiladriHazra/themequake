import type { Effect } from "$themequake/index.js";
import blind from "$themequake/effects/blind.js";
import blockDrop from "$themequake/effects/block-drop.js";
import bubblegum from "$themequake/effects/bubblegum.js";
import deadweight from "$themequake/effects/deadweight.js";
import departures from "$themequake/effects/departures.js";
import downpour from "$themequake/effects/downpour.js";
import dusk from "$themequake/effects/dusk.js";
import eventHorizon from "$themequake/effects/event-horizon.js";
import fetchIt from "$themequake/effects/fetch.js";
import firstBloom from "$themequake/effects/first-bloom.js";
import hammerfall from "$themequake/effects/hammerfall.js";
import heatVision from "$themequake/effects/heat-vision.js";
import hyperjump from "$themequake/effects/hyperjump.js";
import iris from "$themequake/effects/iris.js";
import joyride from "$themequake/effects/joyride.js";
import liquidEclipse from "$themequake/effects/liquid-eclipse.js";
import liquidGlass from "$themequake/effects/liquid-glass.js";
import meteor from "$themequake/effects/meteor.js";
import moonhop from "$themequake/effects/moonhop.js";
import nightShift from "$themequake/effects/night-shift.js";
import nineLives from "$themequake/effects/nine-lives.js";
import origami from "$themequake/effects/origami.js";
import pageTurner from "$themequake/effects/page-turner.js";
import paintJob from "$themequake/effects/paint-job.js";
import popArt from "$themequake/effects/pop-art.js";
import portal from "$themequake/effects/portal.js";
import sentinel from "$themequake/effects/sentinel.js";
import softFocus from "$themequake/effects/soft-focus.js";
import spectrum from "$themequake/effects/spectrum.js";
import sundae from "$themequake/effects/sundae.js";
import sundown from "$themequake/effects/sundown.js";
import symbiote from "$themequake/effects/symbiote.js";
import tablecloth from "$themequake/effects/tablecloth.js";
import webspinner from "$themequake/effects/webspinner.js";
import zip from "$themequake/effects/zip.js";

export const sets = [
  { id: "all", name: "All" },
  { id: "everyday", name: "Everyday" },
  { id: "heroes", name: "Heroes" },
  { id: "animals", name: "Animals" },
  { id: "space", name: "Space" },
  { id: "light", name: "Light and water" },
  { id: "things", name: "Things" },
  { id: "paper", name: "Paper" },
  { id: "arcade", name: "Arcade" },
  { id: "nature", name: "Nature" },
  { id: "sweets", name: "Sweets" },
  { id: "print", name: "Paint and print" },
] as const;
export type SetId = (typeof sets)[number]["id"];

export interface Entry {
  fx: Effect;
  id: string;
  name: string;
  line: string;
  /** What it is called in code. */
  code: string;
  set: SetId;
  /** The moment that sells it. */
  best: number;
}
const row = (fx: unknown, code: string, set: SetId, best: number): Entry => {
  const e = fx as Effect;
  return { fx: e, id: e.id, name: e.title, line: e.line, code, set, best };
};

export const effects: Entry[] = [
  row(webspinner, "webspinner", "animals", 0.5),
  row(hammerfall, "hammerfall", "heroes", 0.5),
  row(sundown, "sundown", "nature", 0.47),
  row(bubblegum, "bubblegum", "sweets", 0.53),
  row(fetchIt, "fetchIt", "animals", 0.5),
  row(eventHorizon, "eventHorizon", "space", 0.3),
  row(pageTurner, "pageTurner", "paper", 0.42),
  row(blockDrop, "blockDrop", "arcade", 0.5),
  row(symbiote, "symbiote", "heroes", 0.58),
  row(iris, "iris", "everyday", 0.5),
  row(blind, "blind", "animals", 0.42),
  row(liquidGlass, "liquidGlass", "light", 0.62),
  row(firstBloom, "firstBloom", "nature", 0.36),
  row(sentinel, "sentinel", "heroes", 0.58),
  row(joyride, "joyride", "things", 0.45),
  row(paintJob, "paintJob", "print", 0.5),
  row(meteor, "meteor", "space", 0.36),
  row(dusk, "dusk", "everyday", 0.45),
  row(sundae, "sundae", "sweets", 0.46),
  row(moonhop, "moonhop", "animals", 0.45),
  row(portal, "portal", "heroes", 0.55),
  row(popArt, "popArt", "print", 0.4),
  row(origami, "origami", "paper", 0.42),
  row(spectrum, "spectrum", "light", 0.6),
  row(zip, "zip", "things", 0.55),
  row(nineLives, "nineLives", "animals", 0.78),
  row(hyperjump, "hyperjump", "space", 0.46),
  row(softFocus, "softFocus", "everyday", 0.3),
  row(heatVision, "heatVision", "heroes", 0.45),
  row(tablecloth, "tablecloth", "things", 0.42),
  row(downpour, "downpour", "light", 0.6),
  row(nightShift, "nightShift", "animals", 0.42),
  row(liquidEclipse, "liquidEclipse", "space", 0.45),
  row(departures, "departures", "things", 0.42),
  row(deadweight, "deadweight", "things", 0.42),
];
/** What the gallery opens with, ordered so that no two neighbours share a colour. */
export const picks = ["hammerfall", "event-horizon", "symbiote", "liquid-glass", "joyride", "hyperjump", "liquid-eclipse", "nine-lives"].map((id) => effects.find((e) => e.id === id)!);
export const find = (id: string) => effects.find((e) => e.id === id);
