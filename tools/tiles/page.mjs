// the page itself: the photograph, a name, a few links, a headline and a button. 960 by 540
import { readFileSync } from "node:fs";

const FONTS = process.env.FONTS || "node_modules";
const data = (p) => readFileSync(p).toString("base64");
const face = (name, file) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${data(`${FONTS}/${file}`)});font-weight:100 900}`;
const one = (n) => `@fontsource/${n}/files/${n}-latin-400-normal.woff2`;
const all = (n) => `@fontsource-variable/${n}/files/${n}-latin-wght-normal.woff2`;
// file, weight, spacing, line height
const fonts = {
  instrument: [one("instrument-serif"), 400, "-.03em", 0.92],
  gloock: [one("gloock"), 400, "-.025em", 0.96],
  bagel: [one("bagel-fat-one"), 400, "-.02em", 0.95],
  dm: [one("dm-serif-display"), 400, "-.025em", 0.94],
  rammetto: [one("rammetto-one"), 400, "-.045em", 1],
  familjen: [all("familjen-grotesk"), 600, "-.055em", 0.9],
  schibsted: [all("schibsted-grotesk"), 700, "-.055em", 0.92],
  syne: [all("syne"), 800, "-.05em", 0.95],
  fraunces: [all("fraunces"), 600, "-.045em", 0.94],
};
// the word is as wide as the page, or as high as it may be
const fit = (p) => `<script>document.fonts.ready.then(() => { const w = document.getElementById("w"), c = document.createElement("canvas").getContext("2d"), s = getComputedStyle(w); c.font = "400 200px H"; c.font = s.fontWeight + " 200px H"; c.letterSpacing = parseFloat(s.letterSpacing) / 300 * 200 + "px";
const m = c.measureText(w.textContent), wide = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, high = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(${p.room?.[0] ?? 904} / wide, ${p.room?.[1] ?? 300} / high), z = 200 * k;
w.style.cssText = "font-size:" + z + "px;line-height:0;letter-spacing:" + parseFloat(s.letterSpacing) / 300 * z + "px;left:" + (480 - wide * k / 2 + m.actualBoundingBoxLeft * k) + "px;top:0"; const r = document.createRange(); const b = document.createElement("b"); b.style.cssText = "display:inline-block;width:0;height:0"; w.append(b); w.style.top = ${p.room?.[2] ?? 74} + m.actualBoundingBoxAscent * k - b.getBoundingClientRect().bottom + "px"; b.remove(); })</script>`;
/** A painted page: one word as big as the page will take, behind what the painting is about. */
function poster(p, photos, dark) {
  const [file, weight, space] = fonts[p.font];
  const pic = (n) => `url(data:image/png;base64,${data(`${photos}/${p.id}-${dark ? "night" : "day"}${n}.png`)}) 0 0/960px 540px`;
  return `<!doctype html><meta charset="utf-8"><style>${face("H", file)}${face("U", all("schibsted-grotesk"))}
*{margin:0;box-sizing:border-box}
body{width:960px;height:540px;overflow:hidden;position:relative;background:${pic("")};color:${dark ? p.nightInk : p.dayInk};-webkit-font-smoothing:antialiased}
body::after{content:"";position:absolute;inset:0;background:${pic("-front")}}
h1{position:absolute;inset:0;font:${weight} 300px/.8 H;letter-spacing:${space};white-space:nowrap}
h1 span{position:absolute}
header{position:absolute;z-index:2;inset:24px 28px auto;display:flex;justify-content:space-between;align-items:center;font:600 21px/1 U;letter-spacing:-.03em}
i{width:56px;height:30px;border-radius:99px;border:2.5px solid;position:relative}
i::after{content:"";position:absolute;top:3.5px;${dark ? "right" : "left"}:3.5px;width:18px;height:18px;border-radius:50%;background:currentColor}
</style><header><b>${p.name}</b><i></i></header><h1>${p.word ? `<span id="w">${p.word}</span>` : p.head}</h1>${p.word ? fit(p) : ""}`;
}
export function page(p, photos, dark) {
  if (p.poster) return poster(p, photos, dark);
  const [file, weight, space, line] = fonts[p.font];
  const [ink, wall] = dark ? [p.nightInk, p.night] : [p.dayInk, p.day];
  const pale = parseInt(ink.slice(1, 3), 16) > 150;
  return `<!doctype html><meta charset="utf-8"><style>${face("H", file)}${face("U", all("schibsted-grotesk"))}
*{margin:0;box-sizing:border-box}
body{width:960px;height:540px;overflow:hidden;position:relative;background:url(data:image/png;base64,${data(`${photos}/${p.id}-${dark ? "night" : "day"}.png`)}) 0 0/960px 540px;color:${ink};font:500 15px/1.35 U;letter-spacing:-.01em;-webkit-font-smoothing:antialiased}
header{position:absolute;inset:26px 32px auto;display:flex;align-items:center;gap:24px}
b{font:${weight} 26px/1 H;letter-spacing:-.02em;margin-right:auto}
i{width:44px;height:24px;border-radius:99px;border:2px solid;position:relative}
i::after{content:"";position:absolute;top:3px;${dark ? "right" : "left"}:3px;width:14px;height:14px;border-radius:50%;background:currentColor}
main{position:absolute;bottom:32px;left:32px}
h1{font:${weight} ${p.size}px/${line} H;letter-spacing:${space};white-space:nowrap}
p{margin:16px 0 20px;white-space:nowrap}
a{display:inline-block;padding:12px 20px;border-radius:99px;background:${ink};color:${pale ? (dark ? p.night : p.day) : "#fff"}}
.r main{left:auto;right:32px;min-width:392px}
.t main{left:0;right:0;bottom:auto;top:84px;text-align:center}
</style><body class="${p.side}"><header><b>${p.name}</b>${p.links.map((n) => `<span>${n}</span>`).join("")}<i></i></header><main><h1>${p.head}</h1>${p.line ? `<p>${p.line}</p>` : ""}${p.side === "t" ? "" : `<a>${p.go}</a>`}</main>`;
}
