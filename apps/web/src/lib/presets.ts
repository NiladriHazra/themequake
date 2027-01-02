import type { Setting } from "$themequake/index.js";

type Preset = { name: string; set: Record<string, Setting> };
/** When in the film the looks of an effect are easiest to tell apart, where that is not its best moment. Then how near, and where. */
export const shots: Record<string, [at: number, near?: number, eye?: [number, number]]> = {
  hammerfall: [0.52, 1.4, [0.5, 0.45]],
  downpour: [0.24],
  sentinel: [0.72],
  portal: [0.45],
  meteor: [0.27],
  joyride: [0.58],
  "liquid-eclipse": [0.75],
  zip: [0.48, 2, [0.8, 0.45]],
  nebula: [0.39],
  kintsugi: [0.51],
  webspinner: [0.58],
  "paper-plane": [0.42],
  aperture: [0.3, 1.8, [0.72, 0.36]],
};

export const presets: Record<string, Preset[]> = {
  hammerfall: [
    { name: "Ragnarok", set: { lightning: "#ff5a3c", glass: "#ff6a45", pieces: 560, force: 1.7, bolts: 11, spin: 1.8, shake: 1.8 } },
    { name: "Clean break", set: { lightning: "#ffffff", pieces: 90, bolts: 1, storm: 0.3, shake: 0.2 } },
  ],
  zip: [
    { name: "Raincoat", set: { metal: "#d9dde3", tape: "#f2b705", teeth: 0.7, give: 1.6 } },
    { name: "Leather", set: { metal: "#e8e8ec", tape: "#0d0d0f", teeth: 1.4, wide: 1.4, shine: 1.7 } },
  ],
  symbiote: [
    { name: "Carnage", set: { goo: "#5c0508", eyes: "#ffe9d6", sheen: "#ff8a70", tendrils: 8, size: 1.15, gloss: 1.5 } },
    { name: "Slime", set: { goo: "#1f8a2e", eyes: "#f6ffb8", sheen: "#d8ff9a", tendrils: 3, size: 0.85, gloss: 1.8 } },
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
    { name: "Black cat", set: { fur: "#4a4748", slant: 0.1 } },
    { name: "Big cat", set: { fur: "#c98a45", claws: 1.4, curl: 1.5 } },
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
    { name: "Terminal 5", set: { rows: 22, flaps: 10, wrong: 0.5, gap: 0.4 } },
    { name: "Village halt", set: { rows: 6, flaps: 3, wave: 0.6, wrong: 0.2, accent: "#2fb36d" } },
  ],
  meteor: [
    { name: "Ice comet", set: { fire: "#4fa8ff", tail: 14, sparks: 700 } },
    { name: "Extinction", set: { size: 1.9, burn: 1.7, sparks: 900, shake: 2 } },
  ],
  moonhop: [
    { name: "Bunny", set: { size: 0.6, hops: 6, high: 0.7 } },
    { name: "Low gravity", set: { hops: 2, high: 1.9, ripple: 2 } },
  ],
  joyride: [
    { name: "Toy car", set: { size: 0.6, drift: 0.3, smoke: 0.5 } },
    { name: "Burnout", set: { drift: 1.5, smoke: 1.5, lamps: "#9fd2ff" } },
  ],
  sentinel: [
    { name: "Quick throw", set: { bounces: 2, spin: 2.4, push: 1.6 } },
    { name: "Trick shot", set: { bounces: 6, size: 0.7, sparks: "#8fd4ff" } },
  ],
  portal: [
    { name: "Mirror world", set: { fire: "#5aa0ff", glyph: 1.8, spin: 0.5 } },
    { name: "Unstable", set: { spin: 3, many: 3000, long: 2.2, ring: 1.3 } },
  ],
  hyperjump: [
    { name: "Wormhole", set: { blue: "#9a5cff", twist: 3, long: 1.4 } },
    { name: "Red line", set: { blue: "#ff4a3d", stars: 1.8, twist: 0, shake: 1.8 } },
  ],
  spectrum: [
    { name: "Wide open", set: { fan: 1.5, beam: 1.6 } },
    { name: "Laser", set: { beam: 0.4, fan: 0.2, turn: 0.4 } },
  ],
  "liquid-glass": [
    { name: "Bubble", set: { bend: 0.5, thick: 0.4, split: 2.6, wobble: 2 } },
    { name: "Paperweight", set: { bend: 2.2, thick: 2.2, wobble: 0.3, beads: 0 } },
  ],
  webspinner: [
    { name: "Attic", set: { rings: 28, silk: 0.6, sag: 1.8, size: 0.7 } },
    { name: "Big one", set: { rings: 9, silk: 2.4, size: 1.8 } },
  ],
  fetch: [
    { name: "Small dog", set: { size: 0.6, wild: 1.7, spread: 0.7 } },
    { name: "Big dog", set: { size: 1.6, wild: 0.5, press: 1.7 } },
  ],
  blind: [
    { name: "Baby", set: { size: 0.6, sag: 0.4, swing: 1.8 } },
    { name: "Heavy", set: { size: 1.5, sag: 2.2, wood: "#5a3a28" } },
  ],
  iris: [
    { name: "Green", set: { inner: "#c9a14a", outer: "#4f8a4c" } },
    { name: "Brown", set: { inner: "#c77a35", outer: "#6b3d22", fibres: 1.3 } },
    { name: "Ice", set: { inner: "#dfe9f2", outer: "#6f9fd0", width: 0.8 } },
  ],
  dusk: [
    { name: "Dawn", set: { light: "#ffc7d6", warm: 1.3, soft: 1.5, tilt: -0.4 } },
    { name: "Plain", set: { light: "#ffffff", warm: 0, soft: 0.8, tilt: 0 } },
  ],
  "soft-focus": [
    { name: "Blink", set: { blur: 0.5, breath: 0, speed: 1.6 } },
    { name: "Dreamy", set: { blur: 2.2, breath: 2.4, speed: 0.7 } },
  ],
  "page-turner": [
    { name: "Old atlas", set: { sheets: 2, one: "#2f6f6a", two: "#e9d9b0", curl: 1.5, pattern: 1 } },
    { name: "Flat colour", set: { sheets: 2, one: "#3f5bff", two: "#ff8fc4", pattern: 0, lean: 1.5 } },
  ],
  origami: [
    { name: "Big folds", set: { folds: 6, wave: 0.3 } },
    { name: "Fine pleats", set: { folds: 18, slant: 58, tight: 0.9 } },
  ],
  "block-drop": [
    { name: "Handheld", set: { a: "#9bbc0f", b: "#6f9410", c: "#306230", d: "#1d4a1d", shine: 0.5 } },
    { name: "Big bricks", set: { size: 1.7, shine: 1.6 } },
  ],
  "first-bloom": [
    { name: "Daisies", set: { a: "#ffffff", b: "#ffd23f", c: "#fff3c9", petals: 9, size: 0.8 } },
    { name: "Midnight", set: { a: "#3b2f8f", b: "#8f6bff", c: "#1f6f8b", size: 1.4, turn: 2 } },
  ],
  sundown: [
    { name: "Arctic", set: { sun: "#f4fbff", near: "#8fe0e6", far: "#23408f", bands: 7 } },
    { name: "Desert", set: { sun: "#fff0c2", near: "#ffb03b", far: "#b3262e", bands: 3, size: 1.5, wave: 0.4 } },
  ],
  sundae: [
    { name: "Chocolate", set: { sauce: "#5a2a18", clear: 0.1, wide: 1.3, gloss: 1.3 } },
    { name: "Mint", set: { sauce: "#22b98a", clear: 0.9, thick: 0.8 } },
  ],
  bubblegum: [
    { name: "Mint", set: { gum: "#4fd8b4", thin: 1, wobble: 1.8 } },
    { name: "Grape", set: { gum: "#7a4dff", thin: 0.3, strands: 1.8 } },
  ],
  "paint-job": [
    { name: "In a hurry", set: { strips: 3, rough: 2, wet: 1.8, speed: 1.4 } },
    { name: "Tidy", set: { strips: 7, rough: 0.2, grip: "#2f6bff" } },
  ],
  "pop-art": [
    { name: "Blueprint", set: { a: "#2b5cff", b: "#bfe3ff", line: "#0b1440", spikes: 18 } },
    { name: "Only dots", set: { burst: 0, dot: 1.8 } },
  ],
  hairline: [
    { name: "Laser", set: { light: "#ff3b3b", lean: 0, glow: 1.6 } },
    { name: "Moonbeam", set: { light: "#9fc4ff", lean: 0.4, glow: 0.7 } },
  ],
  mercury: [
    { name: "Rose gold", set: { metal: "#ffc9b0", ripple: 0.6 } },
    { name: "Thin film", set: { thick: 0.5, ripple: 1.6 } },
  ],
  "pin-screen": [
    { name: "Brass", set: { metal: "#ffd58a", size: 1.4, tone: 0.5 } },
    { name: "Bare steel", set: { tone: 0, tall: 1.6 } },
  ],
  sheet: [
    { name: "Square", set: { round: 0, dim: 0.6 } },
  ],
  kintsugi: [
    { name: "Silver", set: { gold: "#dfe6ef", size: 0.8 } },
    { name: "Big pieces", set: { size: 1.7, wide: 1.8 } },
  ],
  "fluted-glass": [
    { name: "Wide reed", set: { ribs: 2.2, bend: 1.3 } },
    { name: "Amber", set: { tint: "#ffdca8", wide: 0.6 } },
  ],
  tone: [
    { name: "Half way", set: { depth: 0.7 } },
  ],
  aurora: [
    { name: "Solar storm", set: { low: "#ff4d6d", mid: "#ff8f3d", top: "#7a3bff", glow: 1.2 } },
    { name: "Faint", set: { glow: 0.55, rays: 0.6, tall: 1.5 } },
  ],
  redaction: [
    { name: "Classified", set: { match: 0, bar: "#0b0b0c", edge: 0 } },
    { name: "Marker", set: { match: 0, bar: "#ff5a36" } },
  ],
  split: [
    { name: "Flat", set: { deep: 0 } },
  ],
  basalt: [
    { name: "Sandstone", set: { stone: "#c9a27a", size: 1.5 } },
    { name: "Shallow", set: { tall: 0.45, size: 0.7, wave: 1.8 } },
  ],
  louvre: [
    { name: "Shutters", set: { slats: 0.5, shade: 1.4 } },
    { name: "All at once", set: { wave: 0 } },
  ],
  "read-through": [
    { name: "Soft", set: { ease: 0.8 } },
  ],
  "flip-card": [
    { name: "Close up", set: { lift: 0.5, round: 0.03 } },
  ],
  "pixel-settle": [
    { name: "Fine", set: { size: 4, grid: 0 } },
  ],
  aperture: [
    { name: "Brass", set: { metal: "#a8783a", blades: 7 } },
    { name: "Twelve blades", set: { blades: 12, turn: 1.6 } },
  ],
  darkroom: [
    { name: "Amber lamp", set: { lamp: "#ff9a1f" } },
    { name: "Still bath", set: { bath: 0.2, grain: 1.4 } },
  ],
  "ink-drop": [
    { name: "Crimson", set: { ink: "#a3123a" } },
    { name: "Slow smoke", set: { ink: "#5b6270", curl: 1.6, dense: 0.6 } },
  ],
  "ice-over": [
    { name: "Big crystals", set: { size: 1.8 } },
    { name: "Hoarfrost", set: { size: 0.6, thick: 1.4, frost: "#f2f6ff" } },
  ],
  marbling: [
    { name: "Endpaper", set: { one: "#7a1f2b", two: "#21402f", three: "#c8a04a", comb: 0.7 } },
    { name: "No paint", set: { paint: 0 } },
  ],
  kaleidoscope: [
    { name: "Ten mirrors", set: { mirrors: 10 } },
    { name: "Triangle", set: { mirrors: 3, turn: 0.6 } },
  ],
  neon: [
    { name: "Open late", set: { tube: "#ff5a1f", second: "#ffd23d" } },
    { name: "One colour", set: { tube: "#7dff6a", second: "#7dff6a", flicker: 0 } },
  ],
  "window-light": [
    { name: "Tall window", set: { panes: 1, soft: 0.6 } },
    { name: "Cold morning", set: { sun: "#dfe8ff", moon: "#7f9cff", panes: 3 } },
  ],
  tide: [
    { name: "Night surf", set: { sea: "#123a6b", foam: 1.4 } },
    { name: "Shallow", set: { sea: "#5fd0c5", swell: 0.6, foam: 0.6 } },
  ],
  tectonic: [
    { name: "Deep ice", set: { heat: "#2aa8ff" } },
    { name: "Hairline cracks", set: { drift: 0.35, glow: 0.7 } },
  ],
  "day-line": [
    { name: "Red planet", set: { air: "#ff8a5c", size: 0.6 } },
    { name: "Two turns", set: { spin: 2 } },
  ],
  "stained-glass": [
    { name: "Chapel", set: { one: "#3b2a8c", two: "#0f7a6c", three: "#e6b422", size: 0.75 } },
    { name: "Large panes", set: { size: 1.7, lead: 1.5 } },
  ],
  "power-cycle": [
    { name: "Green tube", set: { glow: "#8dffb0", lines: 1.8 } },
    { name: "Flat screen", set: { lines: 0, curve: 0 } },
  ],
  combination: [
    { name: "Brass", set: { metal: "#e2b866", rings: 8 } },
    { name: "Three rings", set: { rings: 3 } },
  ],
  ascii: [
    { name: "Amber", set: { ink: "#ffb347", own: 0 } },
    { name: "Large type", set: { size: 1.7 } },
  ],
  skyline: [
    { name: "Winter city", set: { sky: "#8fb4d9", night: "#0f1c33", lamp: "#fff0c9" } },
    { name: "Towers", set: { tall: 1.45 } },
  ],
  foil: [
    { name: "Trading card", set: { size: 0.6, colour: 1.6 } },
    { name: "Just silver", set: { colour: 0.35, spread: 1.4 } },
  ],
  pour: [
    { name: "Mint", set: { tint: "#7fe0c0" } },
    { name: "Still water", set: { tint: "#9fd0ff", slosh: 0.3, bubbles: 0 } },
  ],
  nebula: [
    { name: "Green gas", set: { one: "#43e0a0", two: "#7a4dff" } },
    { name: "Ember", set: { one: "#ff8a2a", two: "#a3203a" } },
  ],
  "iron-filings": [
    { name: "Coarse", set: { size: 1.7 } },
    { name: "Strong magnet", set: { pull: 2, shine: 1.6 } },
  ],
  "star-chart": [
    { name: "Parchment", set: { sky: "#4a3520", line: "#f0d9a8" } },
    { name: "Close up", set: { size: 1.6 } },
  ],
  glitch: [
    { name: "Bad cable", set: { amount: 1.8, blocks: 1.6 } },
    { name: "No colour", set: { split: 0 } },
  ],
  ticker: [
    { name: "Thin tape", set: { rows: 24 } },
    { name: "Wide bands", set: { rows: 5 } },
  ],
  ringfall: [
    { name: "Ice giant", set: { planet: "#7fb8e8", gaps: 1.4 } },
    { name: "From above", set: { tilt: 0.7 } },
  ],
  clockwork: [
    { name: "Steel", set: { brass: "#a9b6c6" } },
    { name: "Watch parts", set: { size: 0.7, turns: 2 } },
  ],
  "cube-turn": [
    { name: "Up close", set: { back: 0.15, lean: 0 } },
    { name: "Showroom", set: { back: 1, floor: 1 } },
  ],
  carousel: [
    { name: "Cool bulb", set: { bulb: "#dfe8ff" } },
    { name: "Clean lens", set: { dust: 0, focus: 0.5 } },
  ],
  thunderhead: [
    { name: "Sandstorm", set: { cloud: "#9a7448", bolt: "#ffe2b0" } },
    { name: "Distant", set: { storm: 0.5 } },
  ],
  "first-snow": [
    { name: "Blizzard", set: { wind: 1.9, flakes: 1.9 } },
    { name: "Ash", set: { snow: "#a8a5a3", flakes: 0.7 } },
  ],
  diff: [
    { name: "Long lines", set: { rows: 10 } },
    { name: "Blue and amber", set: { gone: "#f0a030", added: "#3f8cff" } },
  ],
  zipper: [
    { name: "Silver", set: { metal: "#c9d2dc" } },
    { name: "Chunky", set: { teeth: 0.65 } },
  ],
  contour: [
    { name: "Sea floor", set: { low: "#0b2a5b", high: "#7fe3dc" } },
    { name: "Canyon", set: { low: "#5a1f1a", high: "#ffb27a", wild: 1.5 } },
  ],
  fireflies: [
    { name: "Embers", set: { glow: "#ffa04a" } },
    { name: "Just a few", set: { many: 8 } },
  ],
  caustics: [
    { name: "Lagoon", set: { water: "#4fe0b0", light: 1.4 } },
    { name: "Shallow", set: { depth: 0.4, light: 0.6 } },
  ],
  thermal: [
    { name: "Fever", set: { heat: 1.6 } },
    { name: "Sharp", set: { soft: 0, flow: 0.3 } },
  ],
  "lava-lamp": [
    { name: "Lime", set: { wax: "#3fd07a", lamp: "#e6ff5a" } },
    { name: "Violet", set: { wax: "#8a4dff", lamp: "#ff6ad5" } },
  ],
  letterpress: [
    { name: "Deep press", set: { depth: 1.8 } },
    { name: "Smooth card", set: { grain: 0 } },
  ],
  radar: [
    { name: "Amber", set: { phosphor: "#ffb347" } },
    { name: "Long trail", set: { trail: 1.9 } },
  ],
  corridor: [
    { name: "Straight", set: { twist: 0 } },
    { name: "Spiral", set: { twist: 1.5, frame: 0.4 } },
  ],
  poster: [
    { name: "Soaked", set: { flow: 1.7, band: 1.3 } },
    { name: "Neat rings", set: { flow: 0.15, band: 0.7 } },
  ],
  "paper-plane": [
    { name: "Pink paper", set: { paper: "#ff9db5" } },
    { name: "Stiff card", set: { bend: 0.15, grain: 0.4 } },
  ],
  liftoff: [
    { name: "Blue flame", set: { plume: "#5f8dff", fire: "#ffb05c" } },
    { name: "Thick paint", set: { brush: 1.8, smoke: 1.3 } },
  ],
};
