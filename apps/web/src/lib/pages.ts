// the sample pages the effects are shown on. drawn straight onto a canvas, once per theme, and they remember where every
// letter and picture went, so an effect can pick them up the way it does on a real page
import type { Box } from "$afterdark/index.js";

export type PageName = "journal" | "radio" | "kiosk" | "transit";
export const pageNames: { id: PageName; name: string }[] = [
  { id: "journal", name: "Journal" },
  { id: "radio", name: "Radio" },
  { id: "kiosk", name: "Chair shop" },
  { id: "transit", name: "Timetable" },
];
const FONT = '"Inter", system-ui, sans-serif';

class Sheet {
  boxes: Box[] = [];
  phone: boolean;
  constructor(public c: CanvasRenderingContext2D, public w: number, public h: number, public dark: boolean) {
    this.phone = w < h;
  }
  tone(light: string, dark: string) {
    return this.dark ? dark : light;
  }
  fill(color: string) {
    this.c.fillStyle = color;
    this.c.fillRect(0, 0, this.w, this.h);
  }
  /** y is the baseline. Gives back where the line ended. */
  text(s: string, x: number, y: number, size: number, color: string, { weight = 500, track = -0.02, right = false } = {}) {
    const { c } = this;
    c.font = `${weight} ${size}px ${FONT}`;
    c.fillStyle = color;
    c.textBaseline = "alphabetic";
    const at = (i: number) => c.measureText(s.slice(0, i)).width + i * track * size;
    const from = right ? x - at(s.length) : x;
    for (let i = 0; i < s.length; i++) c.fillText(s.charAt(i), from + at(i), y);
    // big type comes off letter by letter, small type word by word
    const parts: [number, number][] = size > 38 ? [...s].map((_, i): [number, number] => [i, i + 1]) : [...s.matchAll(/\S+/g)].map((m): [number, number] => [m.index, m.index + m[0].length]);
    for (const [a, b] of parts) {
      if (!s.slice(a, b).trim()) continue;
      const l = from + at(a);
      const r = from + at(b) - track * size;
      this.boxes.push({ x: (l + r) / 2, y: y - size * 0.3, hx: (r - l) / 2, hy: size * 0.5, ink: true, round: 0, size });
    }
    return from + at(s.length);
  }
  /** A picture or a button: drawn inside its own rounded box, with 0,0 in its corner. */
  block(x: number, y: number, w: number, h: number, round: number, color: string, draw?: (c: CanvasRenderingContext2D) => void) {
    const { c } = this;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.roundRect(0, 0, w, h, round);
    c.clip();
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    draw?.(c);
    c.restore();
    this.boxes.push({ x: x + w / 2, y: y + h / 2, hx: w / 2, hy: h / 2, ink: false, round });
  }
  rule(x: number, y: number, w: number, color: string) {
    this.c.fillStyle = color;
    this.c.fillRect(x, y, w, 1.5);
  }
  /** The theme button of the sample page: where its effect starts. */
  knob(x: number, y: number, ink: string, paper: string) {
    this.block(x, y, 64, 36, 18, ink, (c) => {
      c.fillStyle = paper;
      c.beginPath();
      c.arc(this.dark ? 46 : 18, 18, 12, 0, 7);
      c.fill();
    });
  }
}
const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};

function posters(s: Sheet, x: number, y: number, w: number, h: number, gap: number, n: number) {
  const each = (w - gap * (n - 1)) / n;
  const art: [string, (c: CanvasRenderingContext2D) => void][] = [
    ["#ff5a2b", (c) => { disc(c, each * 0.5, h * 0.56, each * 0.34, "#ffd9b8"); c.fillStyle = "#c22d10"; c.fillRect(0, h * 0.56, each, h * 0.44); disc(c, each * 0.5, h * 0.56, each * 0.13, "#ff5a2b"); }],
    ["#1f3fd6", (c) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#1f3fd6" : "#9db4ff"; c.beginPath(); c.arc(0, h, each * (1.25 - i * 0.18), 0, 7); c.fill(); } }],
    ["#0f7a52", (c) => { c.fillStyle = "#b9ecd0"; for (let i = -6; i < 14; i++) { c.save(); c.translate(i * each * 0.18, 0); c.rotate(-0.7); c.fillRect(0, -h, each * 0.075, h * 3); c.restore(); } }],
    ["#f3b51b", (c) => { c.fillStyle = "#e4482a"; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(each / 2, h / 2); c.arc(each / 2, h / 2, h, (i * Math.PI) / 5, (i * Math.PI) / 5 + Math.PI / 10); c.fill(); } disc(c, each / 2, h / 2, each * 0.16, "#fff3d6"); }],
  ];
  art.slice(0, n).forEach(([color, draw], i) => s.block(x + i * (each + gap), y, each, h, 18, color, draw));
}

const chair = (c: CanvasRenderingContext2D, w: number, h: number, seat: string, leg: string, kind: number) => {
  const cx = w / 2;
  const k = Math.min(w, h) / 300;
  c.strokeStyle = leg;
  c.lineWidth = 10 * k;
  c.lineCap = "round";
  const top = h * 0.5 - 118 * k;
  const line = (...p: number[]) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(cx + (p[i] ?? 0) * k, top + (p[i + 1] ?? 0) * k); c.stroke(); };
  line(-58, 150, -76, 240);
  line(58, 150, 76, 240);
  line(-34, 150, -42, 226);
  line(34, 150, 42, 226);
  c.fillStyle = seat;
  c.beginPath();
  if (kind === 0) c.roundRect(cx - 74 * k, top, 148 * k, 96 * k, [74 * k, 74 * k, 16 * k, 16 * k]);
  else if (kind === 1) c.arc(cx, top + 54 * k, 58 * k, 0, 7);
  else for (let i = 0; i < 4; i++) c.roundRect(cx + (-70 + i * 38) * k, top - 6 * k, 26 * k, 110 * k, 13 * k);
  c.fill();
  c.beginPath();
  c.roundRect(cx - 86 * k, top + 118 * k, 172 * k, 36 * k, 18 * k);
  c.fill();
  if (kind === 1) line(0, 110, 0, 122);
};

const draws: Record<PageName, (s: Sheet) => [number, number]> = {
  journal(s) {
    const { w, h, phone } = s;
    const m = phone ? 24 : 64;
    const ink = s.tone("#111111", "#f4f3f0");
    const soft = s.tone("#77756f", "#8d8b85");
    s.fill(s.tone("#ffffff", "#0e0e0f"));
    s.text("Field Notes", m, 72, phone ? 20 : 26, ink, { weight: 650, track: -0.035 });
    if (!phone) ["Work", "Studio", "Letters"].forEach((t, i) => s.text(t, w - 480 + i * 104, 71, 21, soft));
    s.knob(w - m - 64, 46, ink, s.tone("#ffffff", "#0e0e0f"));
    if (phone) ["Small", "rooms, long", "evenings."].forEach((t, i) => s.text(t, m - 2, 190 + i * 62, 64, ink, { weight: 650, track: -0.055 }));
    else ["Small rooms,", "long evenings."].forEach((t, i) => s.text(t, m - 6, 228 + i * 122, 132, ink, { weight: 650, track: -0.06 }));
    const y = phone ? 376 : 418;
    s.text(phone ? "A studio in Kolkata drawing" : "A studio in Kolkata drawing type, posters and the odd chair.", m, y, phone ? 18 : 25, soft, { weight: 450 });
    if (phone) {
      s.text("type, posters and the odd chair.", m, y + 26, 18, soft, { weight: 450 });
      posters(s, m, 450, w - m * 2, 330, 14, 2);
    } else posters(s, m, 480, w - m * 2, h - 480 - 56, 22, 4);
    return [w - m - 32, 64];
  },
  radio(s) {
    const { w, h, phone } = s;
    const m = phone ? 24 : 64;
    const ink = s.tone("#10131a", "#eef1f8");
    const soft = s.tone("#6a7180", "#7f879a");
    s.fill(s.tone("#e8ebf1", "#090b12"));
    s.text("Late FM", m, 72, phone ? 20 : 26, ink, { weight: 700, track: -0.04 });
    s.knob(w - m - 64, 46, ink, s.tone("#e8ebf1", "#090b12"));
    const r = phone ? 148 : 252;
    const cx = phone ? w / 2 : m + r;
    const cy = phone ? 288 : h / 2 + 46;
    s.block(cx - r, cy - r, r * 2, r * 2, r, "#17181d", (c) => {
      for (let i = 0; i < 22; i++) {
        c.strokeStyle = i % 5 ? "#24262e" : "#343742";
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(r, r, r * (0.42 + i * 0.026), 0, 7);
        c.stroke();
      }
      const g = c.createConicGradient(0.5, r, r);
      [0, 0.12, 0.25, 0.5, 0.62, 0.75, 1].forEach((p, i) => g.addColorStop(p, i % 3 === 1 ? "#ffffff2b" : "#ffffff00"));
      c.fillStyle = g;
      c.fillRect(0, 0, r * 2, r * 2);
      disc(c, r, r, r * 0.36, "#ff4b1f");
      disc(c, r, r * 0.86, r * 0.1, "#ffd0b5");
      disc(c, r, r, r * 0.035, "#17181d");
    });
    const x = phone ? m : cx + r + 76;
    const right = w - m;
    if (phone) s.text("Night Bus", x - 2, 520, 66, ink, { weight: 700, track: -0.06 });
    else ["Night", "Bus"].forEach((t, i) => s.text(t, x - 6, 256 + i * 134, 156, ink, { weight: 700, track: -0.065 }));
    const y = phone ? 568 : 448;
    (["Last stop, Howrah|4:12", "Rain on the 47|3:38", "Everyone is asleep|5:20", "Driver's song|2:56"] as const).slice(0, phone ? 3 : 4).forEach((row, i) => {
      const [a = "", b = ""] = row.split("|");
      const yy = y + i * (phone ? 46 : 58);
      s.rule(x, yy + (phone ? 16 : 20), right - x, s.tone("#cfd4de", "#1c2130"));
      s.text(a, x, yy, phone ? 18 : 25, i ? soft : ink);
      s.text(b, right, yy, phone ? 18 : 25, soft, { right: true });
    });
    const by = phone ? h - 96 : h - 104;
    s.block(x, by, phone ? 56 : 62, phone ? 56 : 62, 31, "#ff4b1f", (c) => { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(24, 19); c.lineTo(43, 31); c.lineTo(24, 43); c.fill(); });
    s.block(x + 84, by + 26, right - x - 84, 8, 4, s.tone("#c9cfdb", "#222838"), (c) => { c.fillStyle = "#ff4b1f"; c.fillRect(0, 0, (right - x) * 0.36, 8); });
    return [w - m - 32, 64];
  },
  kiosk(s) {
    const { w, h, phone } = s;
    const m = phone ? 24 : 64;
    const ink = s.tone("#2a120b", "#ffe9df");
    const soft = s.tone("#8f6a5c", "#a27d6f");
    s.fill(s.tone("#ffe3d6", "#160c08"));
    s.text("Sit", m, 72, phone ? 20 : 26, ink, { weight: 700, track: -0.04 });
    s.knob(w - m - 64, 46, ink, s.tone("#ffe3d6", "#160c08"));
    if (phone) ["Sit down", "properly."].forEach((t, i) => s.text(t, m - 2, 188 + i * 70, 76, ink, { weight: 700, track: -0.065 }));
    else s.text("Sit down properly.", m - 6, 236, 140, ink, { weight: 700, track: -0.068 });
    const n = phone ? 2 : 3;
    const gap = phone ? 14 : 24;
    const each = (w - m * 2 - gap * (n - 1)) / n;
    const top = phone ? 310 : 300;
    const tall = phone ? 330 : h - top - 116;
    ([["#f6432f", "#ffd9c9", "#7d1710", "Bento", "$240"], ["#ffc93c", "#a3410f", "#6d2a07", "Dot", "$180"], ["#6a4bff", "#d9d0ff", "#23107a", "Rail", "$310"]] as const).slice(0, n).forEach(([bg, seat, leg, name, price], i) => {
      const x = m + i * (each + gap);
      s.block(x, top, each, tall, 26, bg, (c) => chair(c, each, tall, seat, leg, i));
      s.text(name, x + 2, top + tall + (phone ? 32 : 46), phone ? 19 : 27, ink, { weight: 600 });
      s.text(price, x + each - 2, top + tall + (phone ? 32 : 46), phone ? 19 : 27, soft, { right: true });
    });
    if (phone) s.block(m, h - 92, w - m * 2, 56, 28, ink);
    return [w - m - 32, 64];
  },
  transit(s) {
    const { w, h, phone } = s;
    const m = phone ? 24 : 64;
    const ink = s.tone("#0b1c12", "#e6f6ea");
    const soft = s.tone("#5d7565", "#6f8c79");
    s.fill(s.tone("#e2efe3", "#07100b"));
    s.text("Platform 4", m, 72, phone ? 20 : 26, ink, { weight: 650, track: -0.035 });
    s.knob(w - m - 64, 46, ink, s.tone("#e2efe3", "#07100b"));
    s.text("07:42", m - (phone ? 4 : 14), phone ? 240 : 356, phone ? 136 : 336, ink, { weight: 650, track: -0.07 });
    if (!phone) {
      s.block(w - m - 236, 150, 236, 206, 24, "#12b76a", (c) => { c.strokeStyle = "#eafff2"; c.lineWidth = 20; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(66, 103); c.lineTo(168, 103); c.moveTo(124, 58); c.lineTo(170, 103); c.lineTo(124, 148); c.stroke(); });
    }
    const y = phone ? 322 : 474;
    (["#f04438|Coast line|07:42|On time", "#2e6bff|Hill loop|07:49|4 min late", "#f5a300|Airport|07:55|On time", "#9b51e0|Old town|08:03|On time"] as const).forEach((row, i) => {
      const [color = "", name = "", at = "", how = ""] = row.split("|");
      const step = phone ? 78 : 76;
      const yy = y + i * step;
      s.rule(m, yy - step * 0.62, w - m * 2, s.tone("#c3d6c7", "#17261c"));
      s.block(m, yy - (phone ? 21 : 26), phone ? 28 : 34, phone ? 28 : 34, 17, color);
      s.text(name, m + (phone ? 44 : 60), yy, phone ? 22 : 32, ink, { weight: 600, track: -0.035 });
      if (!phone) s.text(at, w * 0.56, yy, 32, ink, { track: -0.035 });
      s.text(phone ? at : how, w - m, yy, phone ? 22 : 32, how.includes("late") ? "#f04438" : soft, { right: true, track: -0.035 });
    });
    if (phone) s.block(m, h - 188, w - m * 2, 148, 22, "#12b76a", (c) => { c.strokeStyle = "#eafff2"; c.lineWidth = 14; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(130, 74); c.lineTo(212, 74); c.moveTo(180, 40); c.lineTo(214, 74); c.lineTo(180, 108); c.stroke(); });
    return [w - m - 32, 64];
  },
};

export interface Drawn {
  pics: [HTMLCanvasElement, HTMLCanvasElement];
  boxes: Box[];
  button: [number, number];
}
export function drawPage(name: PageName, w: number, h: number, dpr: number): Drawn {
  let boxes: Box[] = [];
  let button: [number, number] = [0, 0];
  const one = (dark: boolean) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext("2d");
    if (!c) throw new Error("no 2d canvas");
    c.scale(dpr, dpr);
    const s = new Sheet(c, w, h, dark);
    button = draws[name](s);
    boxes = s.boxes;
    return canvas;
  };
  const pics: Drawn["pics"] = [one(false), one(true)];
  return { pics, boxes, button };
}
