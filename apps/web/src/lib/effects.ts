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

export const effects: Entry[] = [
  row(webspinner, "webspinner", "animals", 0.61),
  row(hairline, "hairline", "everyday", 0.5),
  row(liftoff, "liftoff", "space", 0.52),
  row(poster, "poster", "print", 0.3),
  row(zipper, "zipper", "things", 0.33),
  row(ringfall, "ringfall", "space", 0.5),
  row(paperPlane, "paperPlane", "paper", 0.58),
  row(skyline, "skyline", "things", 0.5),
  row(tide, "tide", "light", 0.25),
  row(windowLight, "windowLight", "light", 0.42),
  row(hammerfall, "hammerfall", "heroes", 0.53),
  row(contour, "contour", "paper", 0.44),
  row(sundown, "sundown", "nature", 0.47),
  row(clockwork, "clockwork", "things", 0.4),
  row(mercury, "mercury", "light", 0.46),
  row(foil, "foil", "light", 0.44),
  row(bubblegum, "bubblegum", "sweets", 0.53),
  row(fireflies, "fireflies", "nature", 0.42),
  row(tectonic, "tectonic", "nature", 0.42),
  row(fetchIt, "fetchIt", "animals", 0.6),
  row(cubeTurn, "cubeTurn", "everyday", 0.52),
  row(marbling, "marbling", "paper", 0.5),
  row(pinScreen, "pinScreen", "things", 0.42),
  row(caustics, "caustics", "light", 0.4),
  row(pour, "pour", "light", 0.5),
  row(eventHorizon, "eventHorizon", "space", 0.36),
  row(pageTurner, "pageTurner", "paper", 0.42),
  row(carousel, "carousel", "light", 0.2),
  row(dayLine, "dayLine", "space", 0.45),
  row(thermal, "thermal", "light", 0.5),
  row(sheet, "sheet", "everyday", 0.3),
  row(blockDrop, "blockDrop", "arcade", 0.5),
  row(nebula, "nebula", "space", 0.45),
  row(neon, "neon", "light", 0.4),
  row(thunderhead, "thunderhead", "nature", 0.49),
  row(lavaLamp, "lavaLamp", "things", 0.56),
  row(symbiote, "symbiote", "heroes", 0.78),
  row(kintsugi, "kintsugi", "things", 0.55),
  row(stainedGlass, "stainedGlass", "things", 0.4),
  row(iris, "iris", "everyday", 0.5),
  row(blind, "blind", "animals", 0.45),
  row(letterpress, "letterpress", "print", 0.24),
  row(firstSnow, "firstSnow", "nature", 0.38),
  row(flutedGlass, "flutedGlass", "light", 0.5),
  row(aperture, "aperture", "things", 0.3),
  row(liquidGlass, "liquidGlass", "light", 0.62),
  row(powerCycle, "powerCycle", "arcade", 0.14),
  row(radar, "radar", "space", 0.42),
  row(ironFilings, "ironFilings", "things", 0.34),
  row(diff, "diff", "everyday", 0.4),
  row(firstBloom, "firstBloom", "nature", 0.36),
  row(tone, "tone", "everyday", 0.3),
  row(sentinel, "sentinel", "heroes", 0.3),
  row(corridor, "corridor", "space", 0.38),
  row(joyride, "joyride", "things", 0.42),
  row(iceOver, "iceOver", "nature", 0.3),
  row(starChart, "starChart", "space", 0.55),
  row(combination, "combination", "things", 0.45),
  row(aurora, "aurora", "space", 0.45),
  row(paintJob, "paintJob", "print", 0.5),
  row(meteor, "meteor", "space", 0.46),
  row(redaction, "redaction", "paper", 0.36),
  row(glitch, "glitch", "everyday", 0.3),
  row(dusk, "dusk", "everyday", 0.45),
  row(ascii, "ascii", "arcade", 0.3),
  row(kaleidoscope, "kaleidoscope", "light", 0.42),
  row(sundae, "sundae", "sweets", 0.46),
  row(split, "split", "everyday", 0.5),
  row(ticker, "ticker", "everyday", 0.36),
  row(moonhop, "moonhop", "animals", 0.36),
  row(portal, "portal", "heroes", 0.6),
  row(basalt, "basalt", "nature", 0.45),
  row(inkDrop, "inkDrop", "light", 0.45),
  row(popArt, "popArt", "print", 0.4),
  row(origami, "origami", "paper", 0.42),
  row(louvre, "louvre", "everyday", 0.5),
  row(spectrum, "spectrum", "light", 0.6),
  row(zip, "zip", "things", 0.55),
  row(darkroom, "darkroom", "light", 0.55),
  row(readThrough, "readThrough", "everyday", 0.5),
  row(nineLives, "nineLives", "animals", 0.205),
  row(hyperjump, "hyperjump", "space", 0.48),
  row(flipCard, "flipCard", "everyday", 0.35),
  row(softFocus, "softFocus", "everyday", 0.3),
  row(heatVision, "heatVision", "heroes", 0.45),
  row(pixelSettle, "pixelSettle", "everyday", 0.3),
  row(tablecloth, "tablecloth", "things", 0.5),
  row(downpour, "downpour", "light", 0.6),
  row(nightShift, "nightShift", "animals", 0.42),
  row(liquidEclipse, "liquidEclipse", "space", 0.45),
  row(departures, "departures", "things", 0.42),
  row(deadweight, "deadweight", "things", 0.42),
];
export const find = (id: string) => effects.find((e) => e.id === id);
