// makes the live page: one html file with everything in it, for a place that only takes a page. node build.mjs <out dir> [effect the editor opens with]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const need = createRequire(here("../../apps/web/package.json"));
const load = (n) => import(pathToFileURL(need.resolve(n)).href);
const { build } = await load("vite");
const { svelte, vitePreprocess } = await load("@sveltejs/vite-plugin-svelte");
const web = here("../../apps/web/");
const [out, first = ""] = process.argv.slice(2);

// the parts the library would fetch while it runs come along as text
const near = {
  name: "near",
  enforce: "pre",
  // this folder has no packages of its own
  resolveId(id, from, more) {
    if (/^svelte(\/|$)/.test(id) && from?.includes("/tools/live/")) return this.resolve(id, `${web}src/app.html`, { ...more, skipSelf: true });
  },
};
const packed = {
  name: "packed",
  enforce: "pre",
  transform(code, id) {
    const file = id.split("?")[0];
    if (file.endsWith("/core/core.js")) return code.replace('fetch(new URL("./core.wasm", import.meta.url))', `Promise.resolve(__file("core.wasm"))`);
    if (file.endsWith("/core/cast.js")) return code.replace('fetch(new URL("../cast/studio.webp", import.meta.url))', `Promise.resolve(__file("studio.webp"))`).replace("fetch(new URL(`../cast/${name}.tq`, import.meta.url))", "__file(`${name}.tq`)");
  },
};
const lib = `${web}static/themequake/`;
const types = { wasm: "application/wasm", tq: "application/octet-stream", webp: "image/webp" };
const files = { "core.wasm": `${lib}core/core.wasm`, "studio.webp": `${lib}cast/studio.webp`, ...Object.fromEntries(["bat", "car", "chimp", "kettlebell", "rabbit", "rock"].map((n) => [`${n}.tq`, `${lib}cast/${n}.tq`])) };

const made = await build({
  root: here("."),
  configFile: false,
  logLevel: "warn",
  publicDir: false,
  plugins: [near, packed, svelte({ configFile: false, preprocess: vitePreprocess() })],
  resolve: {
    alias: { "$lib/tiles": here("shims/tiles.js"), $lib: `${web}src/lib`, $themequake: `${web}static/themequake`, "$app/state": here("shims/state.js"), "$app/navigation": here("shims/navigation.js") },
  },
  build: { write: false, assetsInlineLimit: 1e7, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { codeSplitting: false } } },
});
const list = made.output;
let css = list.filter((f) => f.fileName.endsWith(".css")).map((f) => f.source).join("\n");
css = css.replace(/url\(["']?\/fonts\/([\w.-]+)["']?\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(`${web}static/fonts/${f}`).toString("base64")})`);
const js = list.filter((f) => f.type === "chunk").map((f) => f.code).join("\n");
const text = Object.entries(files).map(([n, p]) => `${JSON.stringify(n)}:"${readFileSync(p).toString("base64")}"`).join(",\n");
const tell = `window.__first=${JSON.stringify(first)};const __FILES={${text}},__TYPES=${JSON.stringify(types)};window.__file=(n)=>{const s=atob(__FILES[n]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return new Response(b,{headers:{"content-type":__TYPES[n.split(".").pop()]}})};`;
const safe = (s) => s.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
const html = readFileSync(here("index.html"), "utf8")
  .replace("</head>", () => `<style>${css}</style>\n  </head>`)
  .replace('<script type="module" src="./main.ts"></script>', () => `<script>${tell}</script>\n    <script type="module">${safe(js.replace(/(["'`])\/page\//g, "$1page/"))}</script>`);
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/index.html`, html);
console.log(list.map((f) => f.fileName).join(" "), (html.length / 1e6).toFixed(2), "MB");
