import type { Effect } from "$themequake/index.js";
import blind from "$themequake/effects/blind.js";
import deadweight from "$themequake/effects/deadweight.js";
import departures from "$themequake/effects/departures.js";
import downpour from "$themequake/effects/downpour.js";
import eventHorizon from "$themequake/effects/event-horizon.js";
import fetchIt from "$themequake/effects/fetch.js";
import hammerfall from "$themequake/effects/hammerfall.js";
import heatVision from "$themequake/effects/heat-vision.js";
import hyperjump from "$themequake/effects/hyperjump.js";
import joyride from "$themequake/effects/joyride.js";
import liquidEclipse from "$themequake/effects/liquid-eclipse.js";
import liquidGlass from "$themequake/effects/liquid-glass.js";
import meteor from "$themequake/effects/meteor.js";
import moonhop from "$themequake/effects/moonhop.js";
import nightShift from "$themequake/effects/night-shift.js";
import nineLives from "$themequake/effects/nine-lives.js";
import portal from "$themequake/effects/portal.js";
import sentinel from "$themequake/effects/sentinel.js";
import spectrum from "$themequake/effects/spectrum.js";
import symbiote from "$themequake/effects/symbiote.js";
import tablecloth from "$themequake/effects/tablecloth.js";
import webspinner from "$themequake/effects/webspinner.js";
import zip from "$themequake/effects/zip.js";

export const sets = [
  { id: "all", name: "All" },
  { id: "heroes", name: "Heroes" },
  { id: "animals", name: "Animals" },
  { id: "space", name: "Space" },
  { id: "light", name: "Light and water" },
  { id: "things", name: "Things" },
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
  row(webspinner, "webspinner", "animals", 0.61),
  row(hammerfall, "hammerfall", "heroes", 0.53),
  row(fetchIt, "fetchIt", "animals", 0.6),
  row(eventHorizon, "eventHorizon", "space", 0.36),
  row(symbiote, "symbiote", "heroes", 0.78),
  row(blind, "blind", "animals", 0.45),
  row(liquidGlass, "liquidGlass", "light", 0.62),
  row(sentinel, "sentinel", "heroes", 0.3),
  row(joyride, "joyride", "things", 0.42),
  row(meteor, "meteor", "space", 0.46),
  row(moonhop, "moonhop", "animals", 0.36),
  row(portal, "portal", "heroes", 0.6),
  row(spectrum, "spectrum", "light", 0.6),
  row(zip, "zip", "things", 0.55),
  row(nineLives, "nineLives", "animals", 0.205),
  row(hyperjump, "hyperjump", "space", 0.48),
  row(heatVision, "heatVision", "heroes", 0.45),
  row(tablecloth, "tablecloth", "things", 0.5),
  row(downpour, "downpour", "light", 0.6),
  row(nightShift, "nightShift", "animals", 0.42),
  row(liquidEclipse, "liquidEclipse", "space", 0.45),
  row(departures, "departures", "things", 0.42),
  row(deadweight, "deadweight", "things", 0.42),
];
/** What the gallery opens with, ordered so that no two neighbours share a colour. */
export const picks = ["hammerfall", "event-horizon", "symbiote", "liquid-glass", "joyride", "hyperjump", "liquid-eclipse", "nine-lives"].map((id) => effects.find((e) => e.id === id)!);
export const find = (id: string) => effects.find((e) => e.id === id);
