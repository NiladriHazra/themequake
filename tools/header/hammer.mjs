// node tools/header/hammer.mjs [address of the dev server]
// the home page's hammer at rest, drawn the way the page draws it, for apps/web/static/page/hammer.webp. it lies there until the real one is drawn
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.setDefaultTimeout(300_000);
await page.goto(`${process.argv[2] ?? "http://localhost:5173"}/switches`);
// the same pose, place and smoothing as in Hero.svelte
const png = await page.evaluate(async () => {
  const from = (p) => import(/* @vite-ignore */ p);
  const [{ portrait }, { default: model }] = [await from("/src/lib/portrait.js"), await from("/static/themequake/models/hammer.js")];
  const canvas = Object.assign(document.createElement("canvas"), { width: 936, height: 936 });
  const draw = portrait(canvas, model);
  for (let nth = 0; nth < 24; nth++) draw({ ...model.show, big: 1.24, up: 0.03, x: -0.015, nth });
  return canvas.toDataURL("image/png");
});
await browser.close();
writeFileSync("/tmp/hammer.png", Buffer.from(png.split(",")[1], "base64"));
execFileSync("python3", ["-c", "from PIL import Image; im = Image.open('/tmp/hammer.png'); print(im.size); im.save('/tmp/hammer.webp', quality=88, alpha_quality=95, method=6)"], { stdio: "inherit" });
