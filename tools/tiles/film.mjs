// films each effect over its own page, for the gallery: node film.mjs <photos dir> [--still] [--pages dir] [ids]
// needs the site running (SITE), ffmpeg, and the fonts: npm i the @fontsource packages of page.mjs somewhere and point FONTS at it
// a finished picture of a page, <photos dir>/page-<id>-day.png and -night.png, is used as it is
// one film is day to night, a rest, night to day, a rest. the two stills are the best moment of each half
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { pages } from "./list.mjs";
import { page as make } from "./page.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const args = process.argv.slice(2);
const still = args.includes("--still");
const keep = args.includes("--pages") ? args.splice(args.indexOf("--pages"), 2)[1] : null;
const [photos, ...ids] = args.filter((a) => a !== "--still");
const out = here("../../apps/web/static/tiles/");
const list = readFileSync(here("../../apps/web/src/lib/effects.ts"), "utf8");
const site = process.env.SITE || "http://localhost:5173";
const FPS = 60, REST = 0.45, W = 960, H = 540, DPR = 4 / 3;
// these come out of the switch itself
const button = new Set(["iris", "bubblegum", "sentinel"]);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
tab.on("pageerror", (e) => console.log(String(e).slice(0, 600)));
for (const id of ids.length ? ids : Object.keys(pages)) {
  const best = +list.match(new RegExp(`import (\\w+) from "\\$themequake/effects/${id}.js"[\\s\\S]*row\\(\\1, .*, ([\\d.]+)\\)`))[2];
  await tab.goto(`${site}/robots.txt`);
  const shots = [];
  for (const dark of [true, false]) {
    const saved = `${photos}/page-${id}-${dark ? "night" : "day"}.png`;
    if (existsSync(saved)) { shots.unshift(readFileSync(saved).toString("base64")); continue; }
    await tab.setContent(make(pages[id], photos, dark));
    await tab.evaluate(() => document.fonts.ready);
    const shot = await tab.screenshot({ type: "png" });
    if (keep) writeFileSync(`${keep}/${id}-${dark ? "night" : "day"}.png`, shot);
    shots.unshift(shot.toString("base64"));
  }
  const seconds = await tab.evaluate(async ([id, W, H, DPR, shots, walls, origin, opts]) => {
    const [G, S, { default: fx }, { words, surfaces }] = await Promise.all([import("/themequake/core/gl.js"), import("/themequake/core/show.js"), import(`/themequake/effects/${id}.js`), import("/themequake/core/words.js")]);
    const k = G.stage();
    const pics = await Promise.all(shots.map(async (b) => {
      const i = new Image();
      i.src = `data:image/png;base64,${b}`;
      await i.decode();
      return i;
    }));
    const rgb = walls.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
    const made = fx(opts);
    const shared = { tex: pics.map((p) => G.picture(k.gl, p)), rgb, w: W, h: H, dpr: DPR, words: surfaces(words(W, H), pics, W, H), origin };
    const at = await Promise.all([true, false].map((toDark) => S.scene(made.fx, made.opts, { ...shared, toDark })));
    const g = document.createElement("canvas").getContext("2d");
    window.shot = (half, t, type, q) => (at[half](t), at[half].onto(g), g.canvas.toDataURL(type, q).split(",")[1]);
    return fx.seconds;
  }, [id, W, H, DPR, shots, [pages[id].day, pages[id].night], button.has(id) ? [906, 38] : [W * 0.56, H * 0.46], pages[id].opts ?? {}]);
  const shot = async (...a) => Buffer.from(await tab.evaluate((a) => window.shot(...a), a), "base64");
  const move = Math.round(seconds * FPS), half = move + Math.round(REST * FPS);
  for (const n of [0, 1]) writeFileSync(`${out}${id}${n ? "-night" : ""}.webp`, await shot(n, Math.round(best * move) / move, "image/webp", 0.86));
  if (!still) {
    const film = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${FPS}`, "-i", "-", "-c:v", "libx264", "-threads", "1", "-crf", "28", "-maxrate", "4200k", "-bufsize", "8400k", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `/tmp/${id}.making.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
    let last;
    for (let i = 0; i < half * 2; i++) {
      const n = i % half;
      if (n <= move) last = await shot(+(i >= half), n / move, "image/jpeg", 0.95);
      if (!film.stdin.write(last)) await new Promise((ok) => film.stdin.once("drain", ok));
    }
    film.stdin.end();
    await new Promise((ok) => film.on("close", ok));
    // across disks a file is copied, and only a whole one takes the place of the old
    copyFileSync(`/tmp/${id}.making.mp4`, `${out}.${id}.mp4`);
    renameSync(`${out}.${id}.mp4`, `${out}${id}.mp4`);
  }
  console.log(id, still ? "pictured" : "filmed");
}
await browser.close();
