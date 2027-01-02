// Photographs every switch on the site as it stands at rest, large and small, for static/page/switches. Run it again after a change to how one looks:
//   node tools/switches/stills.mjs [look,look]
// The words are left off: the visitor's own browser writes them (WORDS in src/lib/stills.ts), because their letters differ from machine to machine.
// It also notes how big each picture is and where the middle of the switch lies in it, in src/lib/stills.json.
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const web = join(dirname(fileURLToPath(import.meta.url)), "../../apps/web"), out = join(web, "static/page/switches");
// the list of the site, read as it is. a tile on a wide screen is about this many pixels across
const TILE = 620, NIGHT = ["lamp", "shutter", "flap"];
const list = [...readFileSync(join(web, "src/lib/switches.ts"), "utf8").matchAll(/^  \{ look: "(\w+)".*?size: (\d+)(?:, small: (\d+))?.*$/gm)].filter((m) => !m[0].includes("off: true"));
const only = process.argv[2]?.split(",");
const jobs = list.filter((m) => !only || only.includes(m[1])).flatMap(([, look, size, small]) => [
  { look, px: (TILE * size) / 100, name: `${look}-day` },
  ...(NIGHT.includes(look) ? [{ look, px: (TILE * size) / 100, name: `${look}-night`, dark: true }] : []),
  ...(small === "0" ? [] : [{ look, px: +(small ?? 34), name: `${look}-small-day` }]),
]);
const { shapes } = await import(join(web, "static/themequake/switches/shapes.js"));
const box = (s) => ({ w: s.w, h: s.h ?? 1, ax: s.air[0], ay: s.air[1], x: s.ox ?? 0, y: s.rise ?? 0, zoom: s.zoom ?? 1 });
writeFileSync(join(web, "src/lib/stills.json"), JSON.stringify(Object.fromEntries(list.map(([, look, , small]) => [look, [box(shapes[look]), ...(small === "0" ? [] : [box({ ...shapes[look], ...shapes[look].small })])]])), null, 2) + "\n");
const browser = await chromium.launch({ args: ["--use-gl=angle", "--enable-unsafe-swiftshader"] });
const types = { ".js": "text/javascript", ".wasm": "application/wasm" };
async function shoot({ look, px, name, dark }) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
  await page.route("http://stills/**", (r) => {
    const at = new URL(r.request().url()).pathname;
    // without the grain, which would make up most of the file. it is far too fine to be missed
    if (at.endsWith("/studio.js")) return r.fulfill({ contentType: types[".js"], body: readFileSync(join(web, "static", at), "utf8").replace("(hash(gl_FragCoord.xy)-.5)/255.", "0.") });
    if (at !== "/") return r.fulfill({ contentType: types[extname(at)] ?? "application/octet-stream", body: readFileSync(join(web, "static", at)) });
    r.fulfill({ contentType: "text/html", body: `<body style="display:grid;place-items:center;height:90vh;color:${dark ? "#f1efe5" : "#24231f"}"><div class="at${dark ? " dark" : ""}"><theme-switch look="${look}" within=".at" light=" " dark=" " system=" " style="--switch-size:${px}px"></theme-switch></div><script type="module" src="/themequake/switches/index.js"></script>` });
  });
  await page.goto("http://stills/");
  await page.waitForSelector("[data-drawn]", { state: "attached", timeout: 90000 });
  // until two pictures of it in a row are the same: a chain has to hang still first
  const take = () => page.evaluate(() => document.querySelector("canvas").toDataURL());
  for (let was = "", now = await take(); was !== now; now = await take()) (was = now), await page.waitForTimeout(700);
  const png = join(tmpdir(), `${name}.png`);
  writeFileSync(png, Buffer.from((await take()).split(",")[1], "base64"));
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=int(sys.argv[3]),method=6)", png, join(out, `${name}.webp`), name.includes("small") ? "90" : "82"]);
  rmSync(png);
  await page.close();
  console.log(name);
}
await Promise.all([0, 1, 2, 3].map(async () => {
  while (jobs.length) await shoot(jobs.shift());
}));
await browser.close();
