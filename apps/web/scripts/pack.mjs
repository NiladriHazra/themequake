// writes the types from the controls, then zips the library. run it after changing an effect: bun run pack
import { execSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lib = fileURLToPath(new URL("../static/afterdark/", import.meta.url));
for (const file of readdirSync(`${lib}effects`).filter((f) => f.endsWith(".js"))) {
  const { default: fx } = await import(`${lib}effects/${file}`);
  const rows = Object.entries(fx.controls).map(([key, c]) => `  /** ${c.label}. ${c.type === "color" ? "A hex colour" : `${c.min} to ${c.max}`}, ${c.value} as made. */\n  ${key}?: ${c.type === "color" ? "string" : "number"};`);
  writeFileSync(`${lib}effects/${file.replace(".js", ".d.ts")}`, `import type { Effect } from "../index.js";\n\n/** ${fx.line} */\ndeclare const effect: Effect<{\n${rows.join("\n")}\n}>;\nexport default effect;\n`);
}
execSync("rm -f afterdark.zip && zip -q -r -X afterdark.zip afterdark", { cwd: `${lib}..` });
