// the small web pages an effect is tried on, drawn by day and by night with everything an effect wants to know about them
import type { Box } from "$themequake/index.js";
import day from "./art/day.webp";
import night from "./art/night.webp";
import readDay from "./art/read-day.webp";
import readNight from "./art/read-night.webp";

export const pages = [
  { id: "launch", name: "Landing page" },
  { id: "story", name: "Article" },
] as const;
export type PageId = (typeof pages)[number]["id"];
export type Device = "desktop" | "phone";
export const sizes: Record<Device, [number, number]> = { desktop: [1280, 800], phone: [400, 780] };

const SERIF = '"Newsreader", Georgia, serif';
const MONO = '"Azeret Mono", ui-monospace, monospace';
const look = {
  launch: [
    { ground: "#f6f2e8", ink: "#1d2430", soft: "#6c6a62", act: "#1d2430", on: "#f6f2e8", line: "#1d243022", art: day },
    { ground: "#0a1122", ink: "#f4efe4", soft: "#98a0b6", act: "#ffb27a", on: "#1b0f10", line: "#f4efe422", art: night },
  ],
  story: [
    { ground: "#fbfaf6", ink: "#1c1d1b", soft: "#74726a", act: "#1c1d1b", on: "#fbfaf6", line: "#1c1d1b1f", art: readDay },
    { ground: "#101114", ink: "#ece9e1", soft: "#8f8f95", act: "#ece9e1", on: "#101114", line: "#ece9e11f", art: readNight },
  ],
};

const loaded = new Map<string, Promise<HTMLImageElement>>();
const image = (src: string) => {
  if (!loaded.has(src)) {
    const i = new Image();
    i.src = src;
    loaded.set(src, i.decode().then(() => i));
  }
  return loaded.get(src)!;
};

export interface Shot {
  pics: [HTMLCanvasElement, HTMLCanvasElement];
  rgb: number[][];
  words: Box[];
  /** The middle of its theme button, in page pixels. */
  button: [number, number];
}

/** Draws one page in both themes, px times as big. */
export async function draw(id: PageId, device: Device, px: number): Promise<Shot> {
  const [w, h] = sizes[device];
  const small = device === "phone";
  const themes = look[id];
  const [arts] = await Promise.all([Promise.all(themes.map((t) => image(t.art))), ...[`300 80px ${SERIF}`, `400 18px ${SERIF}`, `400 13px ${MONO}`].map((f) => document.fonts.load(f).catch(() => null))]);
  let words: Box[] = [];
  let button: [number, number] = [0, 0];

  const pics = themes.map((t, n) => {
    const c = document.createElement("canvas");
    c.width = Math.round(w * px);
    c.height = Math.round(h * px);
    const g = c.getContext("2d")!;
    g.scale(c.width / w, c.height / h);
    g.textBaseline = "alphabetic";
    g.imageSmoothingQuality = "high";
    g.fillStyle = t.ground;
    g.fillRect(0, 0, w, h);
    const list: Box[] = [];

    /** A line of text. Big ones are taken apart letter by letter, as the real thing does. */
    const say = (s: string, x: number, y: number, size: number, color: string, { face = SERIF, weight = 400, space = 0, alone = true } = {}) => {
      g.font = `${weight} ${size}px ${face}`;
      g.letterSpacing = `${space * size}px`;
      g.fillStyle = color;
      g.fillText(s, x, y);
      if (alone)
        for (const m of s.matchAll(size > 38 ? /\S/g : /\S+/g)) {
          const a = g.measureText(s.slice(0, m.index)).width;
          const b = g.measureText(s.slice(0, m.index + m[0].length)).width;
          list.push({ x: x + (a + b) / 2, y: y - size * 0.3, hx: (b - a) / 2, hy: size * 0.51, ink: true, round: 0, size });
        }
      return g.measureText(s).width;
    };
    const block = (x: number, y: number, bw: number, bh: number, r: number) => (g.beginPath(), g.roundRect(x, y, bw, bh, r));
    const thing = (x: number, y: number, bw: number, bh: number, round: number) => list.push({ x: x + bw / 2, y: y + bh / 2, hx: bw / 2, hy: bh / 2, ink: false, round });
    const art = (x: number, y: number, bw: number, bh: number, r: number, [fx, fy] = [0.5, 0.5]) => {
      const i = arts[n]!;
      const k = Math.max(bw / i.width, bh / i.height);
      g.save();
      block(x, y, bw, bh, r);
      g.clip();
      g.drawImage(i, x - (i.width * k - bw) * fx!, y - (i.height * k - bh) * fy!, i.width * k, i.height * k);
      g.restore();
      if (bw * bh < w * h * 0.3) thing(x, y, bw, bh, r);
    };
    const press = (s: string, x: number, y: number, fill = true) => {
      g.font = `500 13.5px ${MONO}`;
      g.letterSpacing = "-0.3px";
      const bw = g.measureText(s).width + 40;
      block(x, y, bw, 46, 23);
      if (fill) (g.fillStyle = t.act), g.fill();
      else (g.strokeStyle = t.line), (g.lineWidth = 1.5), g.stroke();
      say(s, x + 20, y + 28, 13.5, fill ? t.on : t.ink, { face: MONO, weight: 500, space: -0.022, alone: false });
      thing(x, y, bw, 46, 23);
      return bw;
    };
    /** The switch of the page itself: this is what a visitor presses. */
    const toggle = (x: number, y: number, back: string, knob: string) => {
      block(x, y, 52, 28, 14);
      g.fillStyle = back;
      g.fill();
      g.beginPath();
      g.arc(x + (n ? 38 : 14), y + 14, 10, 0, 7);
      g.fillStyle = knob;
      g.fill();
      if (n) {
        g.beginPath();
        g.arc(x + 42.5, y + 10.5, 7.5, 0, 7);
        g.fillStyle = back;
        g.fill();
      }
      thing(x, y, 52, 28, 14);
      button = [x + 26, y + 14];
    };
    const mono = { face: MONO, space: -0.025 };

    if (id === "launch" && !small) {
      art(604, 16, 660, 768, 14, [0.42, 0.5]);
      say("Skyward", 40, 53, 25, t.ink, { space: -0.03 });
      ["Flights", "Crew", "Journal"].reduce((x, s) => x + say(s, x, 51, 13, t.soft, mono) + 26, 342);
      toggle(1192, 32, n ? "#0a1122d9" : "#f6f2e8ee", n ? "#ffcf9e" : "#1d2430");
      say("Watch it", 36, 372, 118, t.ink, { weight: 300, space: -0.055 });
      say("leave", 36, 474, 118, t.ink, { weight: 300, space: -0.055 });
      say("the ground", 36, 576, 118, t.ink, { weight: 300, space: -0.055 });
      say("Stand on the beach at Pad 40 while nine engines", 41, 640, 13.5, t.soft, mono);
      say("light. Blankets, coffee and earplugs included.", 41, 662, 13.5, t.soft, mono);
      const b = press("Book a launch", 40, 714);
      press("Next: 14 March", 40 + b + 10, 714, false);
    } else if (id === "launch") {
      art(12, 72, w - 24, 372, 14, [0.42, 0.2]);
      say("Skyward", 20, 45, 24, t.ink, { space: -0.03 });
      toggle(w - 72, 24, n ? "#26304a" : "#e2dccb", n ? "#ffcf9e" : "#1d2430");
      say("Watch it leave", 17, 520, 64, t.ink, { weight: 300, space: -0.055 });
      say("the ground", 17, 578, 64, t.ink, { weight: 300, space: -0.055 });
      say("Stand on the beach at Pad 40 while", 20, 622, 13.5, t.soft, mono);
      say("nine engines light. Earplugs included.", 20, 644, 13.5, t.soft, mono);
      press("Book a launch", 20, 684);
    } else {
      const x = small ? 20 : 250;
      const wide = small ? w - 40 : 780;
      say("The Long Read", small ? 20 : 40, small ? 45 : 53, 24, t.ink, { space: -0.03 });
      if (!small) ["Science", "Places", "People"].reduce((at, s) => at + say(s, at, 51, 13, t.soft, mono) + 26, 880);
      toggle(small ? w - 72 : 1192, small ? 24 : 32, n ? "#2b2d33" : "#e7e4da", n ? "#f1ead6" : "#1c1d1b");
      g.fillStyle = t.line;
      g.fillRect(0, small ? 72 : 84, w, 1);
      const size = small ? 47 : 84;
      let y = small ? 138 : 190;
      for (const s of small ? ["What a rocket", "sounds like", "from underneath"] : ["What a rocket sounds", "like from underneath"]) say(s, x - size * 0.03, y, size, t.ink, { weight: 300, space: -0.05 }), (y += size * 0.96);
      y += small ? -8 : -30;
      say("By Ines Duarte", x, y, 13, t.ink, mono);
      say("11 minutes", x + 130, y, 13, t.soft, mono);
      art(x, y + 26, wide, small ? 210 : 290, 10, [0.5, 0.45]);
      y += small ? 276 : 364;
      const body = small
        ? ["You feel it before you hear it. First", "the sand starts to move, then the air", "goes solid, and for eleven seconds", "nobody on the beach says a word.", "", "Then somebody laughs."]
        : ["You feel it before you hear it. First the sand starts to move, then the air goes solid,", "and for eleven seconds nobody on the beach says a word. Then somebody laughs, and", "everyone is talking at once, pointing at a light that is already smaller than a star."];
      for (const s of body) say(s, x, y, small ? 20 : 21.5, t.ink, { space: -0.012 }), (y += small ? 29 : 33);
    }
    words = list;
    return c;
  }) as Shot["pics"];
  const rgb = themes.map((t) => [1, 3, 5].map((i) => parseInt(t.ground.slice(i, i + 2), 16) / 255));
  return { pics, rgb, words, button };
}
