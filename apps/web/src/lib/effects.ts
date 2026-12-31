import type { Effect } from "$afterdark/index.js";
import deadweight from "$afterdark/effects/deadweight.js";
import departures from "$afterdark/effects/departures.js";
import downpour from "$afterdark/effects/downpour.js";
import eventHorizon from "$afterdark/effects/event-horizon.js";
import hammerfall from "$afterdark/effects/hammerfall.js";
import heatVision from "$afterdark/effects/heat-vision.js";
import liquidEclipse from "$afterdark/effects/liquid-eclipse.js";
import nightShift from "$afterdark/effects/night-shift.js";
import nineLives from "$afterdark/effects/nine-lives.js";
import symbiote from "$afterdark/effects/symbiote.js";
import tablecloth from "$afterdark/effects/tablecloth.js";
import zip from "$afterdark/effects/zip.js";
import type { PageName } from "./pages";

export interface Entry {
  fx: Effect;
  id: string;
  name: string;
  line: string;
  /** What it is called in code. */
  code: string;
  /** The sample page it is shown on. */
  page: PageName;
  /** The moment that sells it. */
  best: number;
}
const row = (fx: unknown, code: string, page: PageName, best: number): Entry => {
  const e = fx as Effect;
  return { fx: e, id: e.id, name: e.title, line: e.line, code, page, best };
};

export const effects: Entry[] = [
  row(hammerfall, "hammerfall", "radio", 0.6),
  row(zip, "zip", "journal", 0.55),
  row(symbiote, "symbiote", "kiosk", 0.45),
  row(eventHorizon, "eventHorizon", "transit", 0.45),
  row(nightShift, "nightShift", "journal", 0.41),
  row(tablecloth, "tablecloth", "kiosk", 0.52),
  row(nineLives, "nineLives", "radio", 0.52),
  row(downpour, "downpour", "transit", 0.61),
  row(heatVision, "heatVision", "kiosk", 0.49),
  row(deadweight, "deadweight", "journal", 0.4),
  row(liquidEclipse, "liquidEclipse", "transit", 0.54),
  row(departures, "departures", "radio", 0.33),
];
export const find = (id: string) => effects.find((e) => e.id === id);
