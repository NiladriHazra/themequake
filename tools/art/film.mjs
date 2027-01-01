// films an effect over its day and night picture, or over page.html if it has none, for the gallery: film.mjs [ids]. from tools/art, with the dev server on 5173 and ffmpeg
// one loop is day to night, a rest, night to day, a rest. it also leaves the still for each half
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const films = here("../../apps/web/static/films/");
const source = readFileSync(here("worlds.js"), "utf8").replaceAll("export const", "const") + "\nreturn {world,has};";
const paper = readFileSync(here("page.html"), "utf8");
const list = readFileSync(here("../../apps/web/src/lib/effects.ts"), "utf8");
const FPS = 60, REST = 0.55, W = 960, H = 540;

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log(String(e).slice(0, 600)));
for (const id of process.argv.slice(2)) {
  const best = +list.match(new RegExp(`import (\\w+) from "\\$themequake/effects/${id}.js"[\\s\\S]*row\\(\\1, .*, ([\\d.]+)\\)`))[2];
  await page.goto(`${process.env.SITE || "http://localhost:5173"}/robots.txt`);
  await page.setContent(paper);
  await page.evaluate(() => document.fonts.ready);
  const shots = [];
  for (const dark of [false, true]) {
    await page.evaluate((d) => document.documentElement.classList.toggle("dark", d), dark);
    shots.push((await page.screenshot({ type: "png" })).toString("base64"));
  }
  const seconds = await page.evaluate(async ([source, id, W, H, shots]) => {
    const [G, S, { default: fx }] = await Promise.all([import("/themequake/core/gl.js"), import("/themequake/core/show.js"), import(`/themequake/effects/${id}.js`)]);
    const k = G.stage();
    const art = new Function(source)();
    const { words } = await import("/themequake/core/words.js");
    const list = art.has(id) ? [] : words(W, H);
    const world = art.has(id) && art.world(id);
    const load = async (b) => {
      const i = new Image();
      i.src = `data:image/png;base64,${b}`;
      await i.decode();
      return i;
    };
    const pics = !world ? await Promise.all(shots.map(load)) : [0, 1].map((n) => {
      const c = document.createElement("canvas");
      (c.width = W * 2), (c.height = H * 2);
      const gl = c.getContext("webgl2", { preserveDrawingBuffer: true });
      const put = G.program(gl, G.FULL, G.HEAD + world);
      const full = G.mesh(gl, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
      gl.viewport(0, 0, c.width, c.height);
      put({ u_size: [c.width, c.height], u_sec: 0, u_hand: [0, 0], u_on: 0, u_night: n, u_open: 0, u_seed: 3 });
      full.draw();
      return c;
    });
    const made = fx();
    const shared = { tex: pics.map((p) => G.picture(k.gl, p)), rgb: world ? [[1, 1, 1], [0.1, 0.1, 0.1]] : [[244, 241, 232], [20, 20, 22]].map((c) => c.map((v) => v / 255)), w: W, h: H, dpr: 1, words: list, origin: [W * 0.56, H * 0.46] };
    const at = await Promise.all([true, false].map((toDark) => S.scene(made.fx, made.opts, { ...shared, toDark })));
    const g = document.createElement("canvas").getContext("2d");
    window.shot = (half, t, q = 0.95) => (at[half](t), at[half].onto(g), g.canvas.toDataURL("image/jpeg", q).split(",")[1]);
    return fx.seconds;
  }, [source, id, W, H, shots]);
  const dir = mkdtempSync(`${tmpdir()}/film-`);
  const move = Math.round(seconds * FPS), half = move + Math.round(REST * FPS);
  for (let i = 0; i < half * 2; i++) {
    const shot = await page.evaluate(([h, t]) => window.shot(h, t), [+(i >= half), Math.min(1, (i % half) / move)]);
    writeFileSync(`${dir}/${String(i).padStart(4, "0")}.jpg`, Buffer.from(shot, "base64"));
  }
  const run = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
  run("-framerate", `${FPS}`, "-i", `${dir}/%04d.jpg`, "-c:v", "libx264", "-crf", "24", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${films}${id}.mp4`);
  const still = Math.round(best * move);
  run("-i", `${dir}/${String(still).padStart(4, "0")}.jpg`, "-q:v", "86", `${films}${id}.webp`);
  run("-i", `${dir}/${String(half + still).padStart(4, "0")}.jpg`, "-q:v", "86", `${films}${id}-night.webp`);
  rmSync(dir, { recursive: true });
  console.log(id, "filmed");
}
await browser.close();
