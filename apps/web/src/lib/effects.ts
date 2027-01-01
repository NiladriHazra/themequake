import type { Effect } from "$themequake/index.js";
import aperture from "$themequake/effects/aperture.js";
import ascii from "$themequake/effects/ascii.js";
import aurora from "$themequake/effects/aurora.js";
import basalt from "$themequake/effects/basalt.js";
import blind from "$themequake/effects/blind.js";
import blockDrop from "$themequake/effects/block-drop.js";
import bubblegum from "$themequake/effects/bubblegum.js";
import carousel from "$themequake/effects/carousel.js";
import caustics from "$themequake/effects/caustics.js";
import clockwork from "$themequake/effects/clockwork.js";
import combination from "$themequake/effects/combination.js";
import contour from "$themequake/effects/contour.js";
import corridor from "$themequake/effects/corridor.js";
import cubeTurn from "$themequake/effects/cube-turn.js";
import darkroom from "$themequake/effects/darkroom.js";
import dayLine from "$themequake/effects/day-line.js";
import deadweight from "$themequake/effects/deadweight.js";
import departures from "$themequake/effects/departures.js";
import diff from "$themequake/effects/diff.js";
import downpour from "$themequake/effects/downpour.js";
import dusk from "$themequake/effects/dusk.js";
import eventHorizon from "$themequake/effects/event-horizon.js";
import fetchIt from "$themequake/effects/fetch.js";
import fireflies from "$themequake/effects/fireflies.js";
import firstBloom from "$themequake/effects/first-bloom.js";
import firstSnow from "$themequake/effects/first-snow.js";
import flipCard from "$themequake/effects/flip-card.js";
import flutedGlass from "$themequake/effects/fluted-glass.js";
import foil from "$themequake/effects/foil.js";
import glitch from "$themequake/effects/glitch.js";
import hairline from "$themequake/effects/hairline.js";
import hammerfall from "$themequake/effects/hammerfall.js";
import heatVision from "$themequake/effects/heat-vision.js";
import hyperjump from "$themequake/effects/hyperjump.js";
import iceOver from "$themequake/effects/ice-over.js";
import inkDrop from "$themequake/effects/ink-drop.js";
import iris from "$themequake/effects/iris.js";
import ironFilings from "$themequake/effects/iron-filings.js";
import joyride from "$themequake/effects/joyride.js";
import kaleidoscope from "$themequake/effects/kaleidoscope.js";
import kintsugi from "$themequake/effects/kintsugi.js";
import lavaLamp from "$themequake/effects/lava-lamp.js";
import letterpress from "$themequake/effects/letterpress.js";
import liftoff from "$themequake/effects/liftoff.js";
import liquidEclipse from "$themequake/effects/liquid-eclipse.js";
import liquidGlass from "$themequake/effects/liquid-glass.js";
import louvre from "$themequake/effects/louvre.js";
import marbling from "$themequake/effects/marbling.js";
import mercury from "$themequake/effects/mercury.js";
import meteor from "$themequake/effects/meteor.js";
import moonhop from "$themequake/effects/moonhop.js";
import nebula from "$themequake/effects/nebula.js";
import neon from "$themequake/effects/neon.js";
import nightShift from "$themequake/effects/night-shift.js";
import nineLives from "$themequake/effects/nine-lives.js";
import origami from "$themequake/effects/origami.js";
import pageTurner from "$themequake/effects/page-turner.js";
import paintJob from "$themequake/effects/paint-job.js";
import paperPlane from "$themequake/effects/paper-plane.js";
import pinScreen from "$themequake/effects/pin-screen.js";
import pixelSettle from "$themequake/effects/pixel-settle.js";
import popArt from "$themequake/effects/pop-art.js";
import portal from "$themequake/effects/portal.js";
import poster from "$themequake/effects/poster.js";
import pour from "$themequake/effects/pour.js";
import powerCycle from "$themequake/effects/power-cycle.js";
import radar from "$themequake/effects/radar.js";
import readThrough from "$themequake/effects/read-through.js";
import redaction from "$themequake/effects/redaction.js";
import ringfall from "$themequake/effects/ringfall.js";
import sentinel from "$themequake/effects/sentinel.js";
import sheet from "$themequake/effects/sheet.js";
import skyline from "$themequake/effects/skyline.js";
import softFocus from "$themequake/effects/soft-focus.js";
import spectrum from "$themequake/effects/spectrum.js";
import split from "$themequake/effects/split.js";
import stainedGlass from "$themequake/effects/stained-glass.js";
import starChart from "$themequake/effects/star-chart.js";
import sundae from "$themequake/effects/sundae.js";
import sundown from "$themequake/effects/sundown.js";
import symbiote from "$themequake/effects/symbiote.js";
import tablecloth from "$themequake/effects/tablecloth.js";
import tectonic from "$themequake/effects/tectonic.js";
import thermal from "$themequake/effects/thermal.js";
import thunderhead from "$themequake/effects/thunderhead.js";
import ticker from "$themequake/effects/ticker.js";
import tide from "$themequake/effects/tide.js";
import tone from "$themequake/effects/tone.js";
import webspinner from "$themequake/effects/webspinner.js";
import windowLight from "$themequake/effects/window-light.js";
import zip from "$themequake/effects/zip.js";
import zipper from "$themequake/effects/zipper.js";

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

const every: Entry[] = [
  row(hammerfall, "hammerfall", "heroes", 0.43),
  row(sundae, "sundae", "sweets", 0.58),
  row(zip, "zip", "things", 0.62),
  row(nineLives, "nineLives", "animals", 0.49),
  row(symbiote, "symbiote", "heroes", 0.18),
  row(liquidGlass, "liquidGlass", "light", 0.62),
  row(meteor, "meteor", "space", 0.36),
  row(tide, "tide", "light", 0.21),
  row(fetchIt, "fetchIt", "animals", 0.5),
  row(skyline, "skyline", "things", 0.3),
  row(eventHorizon, "eventHorizon", "space", 0.3),
  row(bubblegum, "bubblegum", "sweets", 0.53),
  row(joyride, "joyride", "things", 0.45),
  row(kintsugi, "kintsugi", "things", 0.64),
  row(stainedGlass, "stainedGlass", "things", 0.31),
  row(popArt, "popArt", "print", 0.4),
  row(portal, "portal", "heroes", 0.6),
  row(starChart, "starChart", "space", 0.33),
  row(webspinner, "webspinner", "animals", 0.45),
  row(tectonic, "tectonic", "nature", 0.42),
  row(heatVision, "heatVision", "heroes", 0.45),
  row(glitch, "glitch", "everyday", 0.42),
  row(liquidEclipse, "liquidEclipse", "space", 0.45),
  row(ringfall, "ringfall", "space", 0.2),
  row(pinScreen, "pinScreen", "things", 0.42),
  row(moonhop, "moonhop", "animals", 0.45),
  row(basalt, "basalt", "nature", 0.45),
  row(downpour, "downpour", "light", 0.6),
  row(pour, "pour", "light", 0.42),
  row(flutedGlass, "flutedGlass", "light", 0.5),
  row(hyperjump, "hyperjump", "space", 0.3),
  row(deadweight, "deadweight", "things", 0.42),
  row(foil, "foil", "light", 0.44),
  row(kaleidoscope, "kaleidoscope", "light", 0.4),
  row(nebula, "nebula", "space", 0.27),
  row(iris, "iris", "everyday", 0.5),
  row(clockwork, "clockwork", "things", 0.3),
  row(origami, "origami", "paper", 0.37),
  row(neon, "neon", "light", 0.4),
  row(blockDrop, "blockDrop", "arcade", 0.5),
  row(powerCycle, "powerCycle", "arcade", 0.2),
  row(paintJob, "paintJob", "print", 0.5),
  row(ironFilings, "ironFilings", "things", 0.22),
  row(tablecloth, "tablecloth", "things", 0.42),
  row(inkDrop, "inkDrop", "light", 0.45),
  row(ascii, "ascii", "arcade", 0.2),
  row(firstBloom, "firstBloom", "nature", 0.36),
  row(sundown, "sundown", "nature", 0.47),
  row(dayLine, "dayLine", "space", 0.45),
  row(spectrum, "spectrum", "light", 0.6),
  row(firstSnow, "firstSnow", "nature", 0.32),
  row(departures, "departures", "things", 0.3),
  row(marbling, "marbling", "paper", 0.5),
  row(ticker, "ticker", "everyday", 0.26),
  row(pageTurner, "pageTurner", "paper", 0.32),
  row(cubeTurn, "cubeTurn", "everyday", 0.52),
  row(nightShift, "nightShift", "animals", 0.42),
  row(darkroom, "darkroom", "light", 0.55),
  row(blind, "blind", "animals", 0.42),
  row(louvre, "louvre", "everyday", 0.5),
  row(iceOver, "iceOver", "nature", 0.3),
  row(sentinel, "sentinel", "heroes", 0.58),
  row(combination, "combination", "things", 0.34),
  row(carousel, "carousel", "light", 0.18),
  row(aperture, "aperture", "things", 0.17),
  row(windowLight, "windowLight", "light", 0.42),
  row(aurora, "aurora", "space", 0.45),
  row(diff, "diff", "everyday", 0.34),
  row(corridor, "corridor", "space", 0.38),
  row(radar, "radar", "space", 0.42),
  row(letterpress, "letterpress", "print", 0.24),
  row(lavaLamp, "lavaLamp", "things", 0.56),
  row(thermal, "thermal", "light", 0.5),
  row(caustics, "caustics", "light", 0.4),
  row(fireflies, "fireflies", "nature", 0.42),
  row(contour, "contour", "paper", 0.44),
  row(paperPlane, "paperPlane", "paper", 0.58),
  row(zipper, "zipper", "things", 0.33),
  row(poster, "poster", "print", 0.45),
  row(liftoff, "liftoff", "space", 0.52),
  row(redaction, "redaction", "paper", 0.36),
  row(mercury, "mercury", "light", 0.46),
  row(pixelSettle, "pixelSettle", "everyday", 0.3),
  row(split, "split", "everyday", 0.5),
  row(dusk, "dusk", "everyday", 0.45),
  row(thunderhead, "thunderhead", "nature", 0.49),
  row(softFocus, "softFocus", "everyday", 0.3),
  row(sheet, "sheet", "everyday", 0.3),
  row(flipCard, "flipCard", "everyday", 0.35),
  row(hairline, "hairline", "everyday", 0.5),
  row(readThrough, "readThrough", "everyday", 0.5),
  row(tone, "tone", "everyday", 0.3),
];

// made, and kept, but not good enough to show yet
<<<<<<< HEAD
const resting = new Set(["aurora", "iris", "dusk", "contour", "symbiote", "soft-focus", "neon", "liftoff", "ink-drop", "zipper", "fireflies", "caustics", "thermal", "lava-lamp", "letterpress", "day-line", "foil", "sheet", "corridor", "radar", "basalt", "read-through", "nine-lives", "blind", "cube-turn", "moonhop", "first-bloom", "sundown", "pop-art", "tone", "pixel-settle", "iron-filings", "redaction", "ticker", "glitch", "split", "ice-over", "paint-job", "flip-card", "carousel", "first-snow", "thunderhead", "star-chart", "skyline", "darkroom", "spectrum", "tectonic", "kaleidoscope", "ringfall", "clockwork", "night-shift", "ascii", "diff"]);
// the ranking: one list, the strongest first. an effect that is not in it comes after all that are
const rank = `
hammerfall event-horizon tide page-turner fluted-glass zip mercury paper-plane power-cycle origami poster aperture kintsugi downpour
pour window-light hairline marbling stained-glass sundae combination portal nebula liquid-glass liquid-eclipse block-drop
pin-screen hyperjump webspinner bubblegum tablecloth meteor
departures joyride deadweight heat-vision sentinel louvre fetch
=======
const resting = new Set(["iris", "aurora", "dusk", "contour", "symbiote", "soft-focus", "neon", "liftoff", "ink-drop", "zipper", "fireflies", "caustics", "thermal", "lava-lamp", "letterpress", "day-line", "foil", "sheet", "corridor", "radar", "basalt", "read-through", "nine-lives", "blind", "cube-turn", "moonhop", "first-bloom", "sundown", "pop-art", "tone", "pixel-settle", "iron-filings", "redaction", "ticker", "glitch", "split", "ice-over", "paint-job", "flip-card", "carousel", "first-snow", "thunderhead", "star-chart", "skyline", "darkroom", "spectrum", "tectonic", "kaleidoscope", "ringfall", "clockwork", "night-shift", "ascii", "diff"]);
// the ranking: one list, the strongest first. an effect that is not in it comes after all that are
const rank = `
hammerfall event-horizon tide page-turner kintsugi poster downpour fluted-glass zip mercury paper-plane power-cycle origami aperture marbling pin-screen
pour hairline portal stained-glass combination sundae window-light nebula liquid-glass liquid-eclipse
webspinner bubblegum tablecloth meteor
departures joyride deadweight heat-vision sentinel louvre fetch hyperjump block-drop
>>>>>>> origin/claude/project-thread-onrgvd
`.trim().split(/\s+/);
const place = (e: Entry) => (rank.includes(e.id) ? rank.indexOf(e.id) : rank.length);
/** Everything on show, in the order of the gallery. */
export const effects: Entry[] = every.filter((e) => !resting.has(e.id)).sort((a, b) => place(a) - place(b));

export const find = (id: string) => every.find((e) => e.id === id);
