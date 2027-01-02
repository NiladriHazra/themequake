// makes the npm package in tools/npm/dist out of the library the site runs: only what is on show, and nothing it does not need.
//   bun run npm            builds it and lists what would go out
// models and physics become modules of their own, fetched with import(). every bundler understands that, and none has to be told about .tq or .wasm
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { effects } from "../../apps/web/src/lib/effects.ts";

const here = fileURLToPath(new URL("./", import.meta.url));
const root = join(here, "../../");
const lib = join(root, "apps/web/static/themequake/");
const out = join(here, "dist/");
rmSync(out, { recursive: true, force: true });

const put = (file, text) => (mkdirSync(dirname(out + file), { recursive: true }), writeFileSync(out + file, text));
const swap = (text, from, to) => {
  if (text.split(from).length !== 2) throw new Error(`the library changed, this is not there exactly once any more: ${from}`);
  return text.replace(from, () => to);
};

// everything the entries import, and everything that imports
const files = new Set(), todo = ["index.js", "switches/index.js", ...effects.map((e) => `effects/${e.id}.js`)];
while (todo.length) {
  const file = normalize(todo.pop());
  if (files.has(file)) continue;
  files.add(file);
  for (const [, to] of readFileSync(lib + file, "utf8").matchAll(/^(?:import|export)\b.*?["'](\.[^"']+)["'];$/gm)) todo.push(join(dirname(file), to));
}
// the models they name: cast: ["car"]
const cast = [...files].filter((f) => f.startsWith("effects/")).flatMap((f) => {
  const s = readFileSync(lib + f, "utf8"), list = s.match(/^ {2}cast: (\[.*?\]),/m);
  if (!list && /\bactor\(/.test(s)) throw new Error(`${f} shows a model and does not name it`);
  return list ? JSON.parse(list[1]) : [];
}).sort();

const UNPACK = "const unpack = ({ default: s }) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));\n";
const change = {
  "core/core.js": (s) =>
    swap(swap(s, `const res = await fetch(new URL("./core.wasm", import.meta.url));`, `const bytes = unpack(await import("../data/core.js"));`), "await res.arrayBuffer()", "bytes").replace("let loading", () => `${UNPACK}let loading`),
  "core/cast.js": (s) => {
    s = swap(s, `fetch(new URL("../cast/studio.webp", import.meta.url)).then((r) => r.arrayBuffer()).then((b) => picture(b))`, `import("../data/studio.js").then((m) => picture(unpack(m)))`);
    s = swap(s, "fetch(new URL(`../cast/${name}.tq`, import.meta.url))", "models[name]()");
    s = swap(s, "if (!r.ok) throw new Error(`${name}: ${r.status}`);\n  const b = await r.arrayBuffer();", "const b = unpack(r).buffer;");
    const at = s.search(/\n(?!\/\/|import)/) + 2;
    return `${s.slice(0, at)}${UNPACK}const models = {\n${cast.map((n) => `  ${n}: () => import("../data/${n}.js"),`).join("\n")}\n};\n${s.slice(at)}`;
  },
};
for (const file of files) {
  const text = change[file]?.(readFileSync(lib + file, "utf8")) ?? readFileSync(lib + file, "utf8");
  if (/import\.meta/.test(text)) throw new Error(`${file} asks for a file beside it, and a bundler may lose that`);
  put(file, text);
}
const data = (name, file) => put(`data/${name}.js`, `export default "${readFileSync(lib + file).toString("base64")}";\n`);
data("core", "core/core.wasm");
data("studio", "cast/studio.webp");
for (const n of cast) data(n, `cast/${n}.tq`);

for (const f of ["index.d.ts", ...effects.map((e) => `effects/${e.id}.d.ts`)]) put(f, readFileSync(lib + f, "utf8"));
let types = readFileSync(`${lib}switches/index.d.ts`, "utf8");
for (const [a, b] of [[" | \"jelly\"", ""], [" | \"slide\"", ""], ["shutter, jelly, flap and slide are", "shutter and flap are"]]) types = swap(types, a, b);
put("switches/index.d.ts", types);
for (const f of ["react.js", "react.d.ts"]) cpSync(here + f, out + f);

// the words that go with it
const names = effects.map((e) => `| ${e.name} | \`${e.id}\` | ${e.line} |`).join("\n");
put("README.md", swap(readFileSync(`${here}README.md`, "utf8"), "@@EFFECTS@@", names).replaceAll("@@COUNT@@", effects.length));
cpSync(`${lib}LICENSE-theme-fx`, `${out}LICENSE-theme-fx`);
// credit only the models that are in here
const credits = readFileSync(`${lib}cast/CREDITS.md`, "utf8").split("\n").filter((l) => !l.startsWith("- ") || cast.some((n) => l.startsWith(`- **${n}**`)));
for (const n of cast) if (!credits.some((l) => l.startsWith(`- **${n}**`))) throw new Error(`nobody is credited for ${n}`);
put("CREDITS.md", credits.join("\n"));

// it goes nowhere without a licence
const pkg = JSON.parse(readFileSync(`${here}package.json`, "utf8"));
const licence = `${root}LICENSE`;
if (existsSync(licence)) cpSync(licence, `${out}LICENSE`), (pkg.license = "MIT");
else Object.assign(pkg, { license: "UNLICENSED", private: true });
put("package.json", `${JSON.stringify(pkg, null, 2)}\n`);

console.log(`${effects.length} effects, models: ${cast.join(", ")}${pkg.private ? ". No LICENSE in the repository yet, so npm will refuse to publish this" : ""}`);
execSync("npm pack --dry-run", { cwd: out, stdio: "inherit" });
