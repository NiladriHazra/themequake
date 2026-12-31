import type { Setting } from "$afterdark/index.js";

type Preset = { name: string; set: Record<string, Setting> };
export const presets: Record<string, Preset[]> = {
  hammerfall: [
    { name: "Ragnarok", set: { lightning: "#ff5a3c", pieces: 420, force: 1.7, bolts: 11, spin: 1.8, shake: 1.8 } },
    { name: "Clean break", set: { lightning: "#ffffff", pieces: 90, bolts: 1, storm: 0.3, shake: 0.2 } },
  ],
  zip: [
    { name: "Raincoat", set: { metal: "#d9dde3", tape: "#f2b705", teeth: 0.7, give: 1.6 } },
    { name: "Leather", set: { metal: "#e8e8ec", tape: "#0d0d0f", teeth: 1.4, wide: 1.4, shine: 1.7 } },
  ],
  symbiote: [
    { name: "Carnage", set: { goo: "#5c0508", sheen: "#ff8a70", tendrils: 8, teeth: 14, gloss: 1.5 } },
    { name: "Slime", set: { goo: "#1f8a2e", sheen: "#d8ff9a", tendrils: 3, teeth: 6, gloss: 1.8 } },
  ],
  "event-horizon": [
    { name: "Blue shift", set: { disc: "#4f8dff", tilt: 24, roll: 30, swirl: 2.2, glow: 1.4 } },
    { name: "Small and mean", set: { disc: "#ffffff", size: 0.55, wide: 7, tilt: 6, lens: 1.4 } },
  ],
  "night-shift": [
    { name: "Swarm", set: { count: 1600, size: 0.65, flap: 1.6, near: 0.3 } },
    { name: "Belfry", set: { count: 260, size: 1.8, flap: 0.6, near: 1.1, ragged: 1.6, eye: "#ffd23f" } },
  ],
  tablecloth: [
    { name: "Silk", set: { stiff: 0.05, flutter: 1.7, shine: 1.9, weave: 0 } },
    { name: "Canvas", set: { stiff: 0.9, flutter: 0.3, shine: 0.2, weave: 1.4 } },
  ],
  "nine-lives": [
    { name: "Ginger", set: { eyes: "#4fd6c1", fur: "#c8641c", curl: 1.5, slant: 0.1 } },
    { name: "Demon", set: { eyes: "#ff2a1c", fur: "#0a0a0c", claws: 1.5, slant: 1 } },
  ],
  downpour: [
    { name: "Drizzle", set: { rain: 0.35, drops: 0.6, mist: 0.9, storm: 0 } },
    { name: "Monsoon", set: { rain: 1, drops: 1.7, streak: 2, storm: 1.4 } },
  ],
  "heat-vision": [
    { name: "Cold stare", set: { beam: "#3c8bff", ember: "#7fd4ff", width: 0.6, haze: 0.5 } },
    { name: "Full power", set: { beam: "#ff2a1c", ember: "#ffc21a", width: 2, burn: 1.8, haze: 1.8 } },
  ],
  deadweight: [
    { name: "On the moon", set: { gravity: 0.9, bounce: 0.6, kick: 1.8, climb: 0.9 } },
    { name: "Lead", set: { gravity: 6.6, bounce: 0.02, kick: 0.2, climb: 0.3 } },
  ],
  "liquid-eclipse": [
    { name: "Blood moon", set: { sun: "#ff3524", corona: 1.8, wobble: 0.4 } },
    { name: "Mercury", set: { sun: "#dfe8ff", bend: 1.8, split: 2.6, wobble: 1.8, corona: 0.4 } },
  ],
  departures: [
    { name: "Terminal 5", set: { rows: 26, flaps: 12, wrong: 1, gap: 0.4 } },
    { name: "Village halt", set: { rows: 6, flaps: 3, wave: 0.6, wrong: 0.2, accent: "#2fb36d" } },
  ],
};
