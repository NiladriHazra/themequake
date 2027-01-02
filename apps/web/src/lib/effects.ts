import type { Effect } from "$themequake/index.js";
import aperture from "$themequake/effects/aperture.js";
import blockDrop from "$themequake/effects/block-drop.js";
import bubblegum from "$themequake/effects/bubblegum.js";
import combination from "$themequake/effects/combination.js";
import downpour from "$themequake/effects/downpour.js";
import eventHorizon from "$themequake/effects/event-horizon.js";
import flutedGlass from "$themequake/effects/fluted-glass.js";
import hairline from "$themequake/effects/hairline.js";
import hammerfall from "$themequake/effects/hammerfall.js";
import heatVision from "$themequake/effects/heat-vision.js";
import hyperjump from "$themequake/effects/hyperjump.js";
import joyride from "$themequake/effects/joyride.js";
import kintsugi from "$themequake/effects/kintsugi.js";
import liquidEclipse from "$themequake/effects/liquid-eclipse.js";
import liquidGlass from "$themequake/effects/liquid-glass.js";
import louvre from "$themequake/effects/louvre.js";
import marbling from "$themequake/effects/marbling.js";
import mercury from "$themequake/effects/mercury.js";
import meteor from "$themequake/effects/meteor.js";
import nebula from "$themequake/effects/nebula.js";
import origami from "$themequake/effects/origami.js";
import pageTurner from "$themequake/effects/page-turner.js";
import paperPlane from "$themequake/effects/paper-plane.js";
import pinScreen from "$themequake/effects/pin-screen.js";
import portal from "$themequake/effects/portal.js";
import poster from "$themequake/effects/poster.js";
import pour from "$themequake/effects/pour.js";
import powerCycle from "$themequake/effects/power-cycle.js";
import sentinel from "$themequake/effects/sentinel.js";
import sundae from "$themequake/effects/sundae.js";
import tablecloth from "$themequake/effects/tablecloth.js";
import tide from "$themequake/effects/tide.js";
import webspinner from "$themequake/effects/webspinner.js";
import windowLight from "$themequake/effects/window-light.js";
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
export const row = (fx: unknown, code: string, set: SetId, best: number): Entry => {
  const e = fx as Effect;
  return { fx: e, id: e.id, name: e.title, line: e.line, code, set, best };
};

const every: Entry[] = [
  row(hammerfall, "hammerfall", "heroes", 0.43),
  row(sundae, "sundae", "sweets", 0.58),
  row(zip, "zip", "things", 0.62),
  row(liquidGlass, "liquidGlass", "light", 0.62),
  row(meteor, "meteor", "space", 0.36),
  row(tide, "tide", "light", 0.21),
  row(eventHorizon, "eventHorizon", "space", 0.3),
  row(bubblegum, "bubblegum", "sweets", 0.53),
  row(joyride, "joyride", "things", 0.45),
  row(kintsugi, "kintsugi", "things", 0.64),
  row(portal, "portal", "heroes", 0.6),
  row(webspinner, "webspinner", "animals", 0.45),
  row(heatVision, "heatVision", "heroes", 0.45),
  row(liquidEclipse, "liquidEclipse", "space", 0.45),
  row(pinScreen, "pinScreen", "things", 0.42),
  row(downpour, "downpour", "light", 0.6),
  row(pour, "pour", "light", 0.42),
  row(flutedGlass, "flutedGlass", "light", 0.5),
  row(hyperjump, "hyperjump", "space", 0.3),
  row(nebula, "nebula", "space", 0.27),
  row(origami, "origami", "paper", 0.37),
  row(blockDrop, "blockDrop", "arcade", 0.5),
  row(powerCycle, "powerCycle", "arcade", 0.2),
  row(tablecloth, "tablecloth", "things", 0.42),
  row(marbling, "marbling", "paper", 0.5),
  row(pageTurner, "pageTurner", "paper", 0.32),
  row(louvre, "louvre", "everyday", 0.5),
  row(sentinel, "sentinel", "heroes", 0.58),
  row(combination, "combination", "things", 0.34),
  row(aperture, "aperture", "things", 0.17),
  row(windowLight, "windowLight", "light", 0.42),
  row(paperPlane, "paperPlane", "paper", 0.58),
  row(poster, "poster", "print", 0.45),
  row(mercury, "mercury", "light", 0.46),
  row(hairline, "hairline", "everyday", 0.5),
];

// made, and kept, but not good enough to show yet. their code is in resting.ts, so nobody who only looks at the gallery has to wait for it
export const resting = new Set(["iris", "stained-glass", "deadweight", "departures", "fetch", "aurora", "dusk", "contour", "symbiote", "soft-focus", "neon", "liftoff", "ink-drop", "zipper", "fireflies", "caustics", "thermal", "lava-lamp", "letterpress", "day-line", "foil", "sheet", "corridor", "radar", "basalt", "read-through", "nine-lives", "blind", "cube-turn", "moonhop", "first-bloom", "sundown", "pop-art", "tone", "pixel-settle", "iron-filings", "redaction", "ticker", "glitch", "split", "ice-over", "paint-job", "flip-card", "carousel", "first-snow", "thunderhead", "star-chart", "skyline", "darkroom", "spectrum", "tectonic", "kaleidoscope", "ringfall", "clockwork", "night-shift", "ascii", "diff"]);
// the ranking: one list, the strongest first. an effect that is not in it comes after all that are
const rank = `
hammerfall event-horizon tablecloth fluted-glass webspinner mercury page-turner kintsugi combination
downpour zip aperture paper-plane marbling nebula sentinel liquid-glass pour
tide power-cycle pin-screen poster origami hairline sundae meteor heat-vision
bubblegum portal louvre window-light joyride liquid-eclipse hyperjump block-drop
`.trim().split(/\s+/);
const place = (e: Entry) => (rank.includes(e.id) ? rank.indexOf(e.id) : rank.length);
/** Everything on show, in the order of the gallery. */
export const effects: Entry[] = [...every].sort((a, b) => place(a) - place(b));

const more: Entry[] = [];
/** Adds the ones from resting.ts, for a page that can show those too. */
export const bring = (list: Entry[]) => void more.push(...list);
export const find = (id: string) => every.find((e) => e.id === id) ?? more.find((e) => e.id === id);
