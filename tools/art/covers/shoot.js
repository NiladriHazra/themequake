// Photographs every cover: the effect's name as a page, and the real effect stopped half way through it.
//   node tools/art/covers/shoot.js                 all of them
//   node tools/art/covers/shoot.js meteor zip      only these
//   node tools/art/covers/shoot.js meteor --try 0.3,0.4,0.5 --out /tmp    the same cover at other moments, to choose from
//   node tools/art/covers/shoot.js --films         the films that play when you point at a cover, with ffmpeg on the path
// Needs Playwright with Chromium. It draws at twice the size and lets the browser write the webp.
const { spawn } = require("child_process");
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const LIB = process.env.LIB || path.join(__dirname, "../../../apps/web/static");
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : null);
const tries = opt("--try")?.split(",").map(Number), only = opt("--only");
const films = argv.includes("--films") && !!argv.splice(argv.indexOf("--films"), 1);
const out = opt("--out") || path.join(__dirname, "../../../apps/web/static/covers");
const covers = JSON.parse(fs.readFileSync(path.join(__dirname, "covers.json"), "utf8"));
const ids = argv.length ? argv : Object.keys(covers);
// the site starts each film at the moment its cover was taken, so pointing at a cover sets it going
fs.writeFileSync(path.join(__dirname, "../../../apps/web/src/lib/moments.json"), JSON.stringify(Object.fromEntries(Object.entries(covers).map(([id, c]) => [id, c.t])), null, 1) + "\n");
const types = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm", ".woff2": "font/woff2", ".webp": "image/webp" };

const SIZE = [1280, 720], FPS = 60;

async function film(browser, url, id) {
  const page = await browser.newPage({ viewport: { width: 1660, height: 960 }, deviceScaleFactor: SIZE[0] / 1600 });
  page.on("pageerror", (e) => console.log(id, e.message));
  await page.goto(url);
  await page.waitForFunction("window.ready");
  await page.evaluate((c) => window.lay(c, false), covers[id]);
  const count = await page.evaluate((a) => window.film(...a), [id, covers[id], SIZE, FPS]);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", 24, "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", path.join(out, id + ".mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => ff.on("close", (c) => (c ? no(new Error(`${id}: ffmpeg ${c}`)) : ok())));
  for (let i = 0; i < count; i++) {
    const jpg = Buffer.from(await page.evaluate((i) => window.frame(i), i), "base64");
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  await page.close();
}

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const f = path.join(p.startsWith("/themequake/") ? LIB : __dirname, path.normalize(p));
  fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }).end(b)));
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const id of ids) {
    if (films) {
      await film(browser, `http://localhost:${server.address().port}/cover.html`, id);
      continue;
    }
    for (const dark of [false, true]) {
      if (only && (only === "night") !== dark) continue;
      const page = await browser.newPage({ viewport: { width: 1660, height: 960 }, deviceScaleFactor: tries ? 1 : 2 });
      if (tries) page.on("console", (m) => console.log(m.text()));
      page.on("pageerror", (e) => console.log(id, e.message));
      await page.goto(`http://localhost:${server.address().port}/cover.html`);
      await page.waitForFunction("window.ready");
      await page.evaluate(([c, d]) => window.lay(c, d), [covers[id], dark]);
      await page.evaluate(([i, d, c]) => window.take(i, d, c), [id, dark, covers[id]]);
      for (const t of tries || [covers[id].t[+dark]]) {
        await page.evaluate((t) => window.at(t), t);
        const png = (await page.screenshot({ timeout: 0, clip: { x: 30, y: 30, width: 1600, height: 900 } })).toString("base64");
        const webp = await page.evaluate(async (b) => {
          const im = new Image(); im.src = "data:image/png;base64," + b; await im.decode();
          const c = Object.assign(document.createElement("canvas"), { width: 1920, height: 1080 }), x = c.getContext("2d");
          x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, 1920, 1080); return c.toDataURL("image/webp", 0.9).split(",")[1];
        }, png);
        fs.writeFileSync(path.join(out, `${id}${dark ? "-night" : ""}${tries ? "@" + t : ""}.webp`), Buffer.from(webp, "base64"));
      }
      await page.close();
    }
  }
  await browser.close();
  server.close();
})();
