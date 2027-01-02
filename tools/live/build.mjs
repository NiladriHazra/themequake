// makes the live page: one written page and the files it needs beside it, for a place that has no server of ours.
// node build.mjs <out dir> [effect the editor opens with]
// the page shows as soon as index.html and the fonts are there. scripts, models and films come after that, and each only when it is needed
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const need = createRequire(here("../../apps/web/package.json"));
const load = (n) => import(pathToFileURL(need.resolve(n)).href);
const { build } = await load("vite");
const { svelte, vitePreprocess } = await load("@sveltejs/vite-plugin-svelte");
const web = here("../../apps/web/");
const [out, first = ""] = process.argv.slice(2);

const near = {
  name: "near",
  enforce: "pre",
  // this folder has no packages of its own
  resolveId(id, from, more) {
    if (/^svelte(\/|$)/.test(id) && from?.includes("/tools/live/")) return this.resolve(id, `${web}src/app.html`, { ...more, skipSelf: true });
  },
};
// it does not stand at the root of its address, so what the site asks for from there is asked for beside the page
const beside = (text) => text.replace(/(["'`(])\/(page|fonts)\//g, "$1$2/");
const shared = {
  root: here("."),
  configFile: false,
  logLevel: "warn",
  publicDir: false,
  base: "./",
  plugins: [near, svelte({ configFile: false, preprocess: vitePreprocess() })],
  resolve: {
    alias: { "$lib/tiles": here("shims/tiles.js"), $lib: `${web}src/lib`, $themequake: `${web}static/themequake`, "$app/state": here("shims/state.js"), "$app/navigation": here("shims/navigation.js") },
  },
};

// the page as text
const desk = join(tmpdir(), `themequake-live-${process.pid}`);
await build({ ...shared, ssr: { noExternal: true }, build: { ssr: here("page.ts"), outDir: desk, emptyOutDir: true, rollupOptions: { output: { entryFileNames: "page.mjs" } } } });
const written = first ? { head: "", body: "" } : (await import(pathToFileURL(join(desk, "page.mjs")).href)).page();
rmSync(desk, { recursive: true });

// what makes it move
const made = await build({
  ...shared,
  build: { write: false, assetsInlineLimit: 0, cssCodeSplit: false, modulePreload: { polyfill: false }, rollupOptions: { output: { entryFileNames: "app/[name]-[hash].js", chunkFileNames: "app/[name]-[hash].js", assetFileNames: "app/[name]-[hash][extname]" } } },
});
const list = made.output;
const entry = list.find((f) => f.type === "chunk" && f.isEntry);
const css = beside(list.filter((f) => f.fileName.endsWith(".css")).map((f) => f.source).join("\n"));
mkdirSync(`${out}/app`, { recursive: true });
// files of an earlier build have other names and would stay behind
for (const f of readdirSync(`${out}/app`)) rmSync(`${out}/app/${f}`);
for (const f of list) if (f.fileName.startsWith("app/") && !f.fileName.endsWith(".css")) writeFileSync(`${out}/${f.fileName}`, f.type === "chunk" ? beside(f.code) : f.source);
for (const d of ["page", "fonts", "tiles"]) cpSync(`${web}static/${d}`, `${out}/${d}`, { recursive: true, filter: (f) => !f.endsWith(".txt") && !f.endsWith("share.jpg") });

const early = [
  ...["newsreader-300", "azeret-mono-latin-wght-normal"].map((f) => `<link rel="preload" href="fonts/${f}.woff2" as="font" type="font/woff2" crossorigin />`),
  ...[entry.fileName, ...entry.imports].map((f) => `<link rel="modulepreload" href="${f}" crossorigin />`),
  `<link rel="preload" href="page/plume.webp" as="image" type="image/webp" fetchpriority="low" media="(prefers-reduced-motion: no-preference)" />`,
].join("\n    ");
const html = readFileSync(here("index.html"), "utf8")
  .replace("</head>", () => `${early}\n    <style>${css.replaceAll("</style", "<\\/style")}</style>\n    ${beside(written.head)}\n  </head>`)
  .replace('<div id="app" style="display: contents"></div>', () => `<div id="app" style="display: contents">${beside(written.body)}</div>`)
  .replace('<script type="module" src="./main.ts"></script>', () => `${first ? `<script>window.__first=${JSON.stringify(first)}</script>\n    ` : ""}<script type="module" src="${entry.fileName}"></script>`);
writeFileSync(`${out}/index.html`, html);
console.log(list.map((f) => f.fileName).join(" "), (html.length / 1e3).toFixed(0), "KB page");
