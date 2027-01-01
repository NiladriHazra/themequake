// writes the types from the controls, then zips the library. run it after changing an effect: bun run pack
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lib = fileURLToPath(new URL("../static/themequake/", import.meta.url));
const table = [];
for (const file of readdirSync(`${lib}effects`).filter((f) => f.endsWith(".js"))) {
  const { default: fx } = await import(`${lib}effects/${file}`);
  table.push(`| ${fx.title} | \`${file}\` | ${fx.line} |`);
  const rows = Object.entries(fx.controls).map(([key, c]) => {
    const takes = c.type === "color" ? "A hex colour" : c.type === "choice" ? "" : `${c.min} to ${c.max}`;
    const type = c.type === "color" ? "string" : c.type === "choice" ? c.choices.map((v) => JSON.stringify(v)).join(" | ") : "number";
    return `  /** ${[`${c.label}.`, c.hint, `${takes ? `${takes}, ` : ""}${c.value} as made.`].filter(Boolean).join(" ")} */\n  ${key}?: ${type};`;
  });
  writeFileSync(`${lib}effects/${file.replace(".js", ".d.ts")}`, `import type { Effect } from "../index.js";\n\n/** ${fx.line} */\ndeclare const effect: Effect<{\n${rows.join("\n")}\n}>;\nexport default effect;\n`);
}
// the list of effects in the README keeps itself up to date
const readme = readFileSync(`${lib}README.md`, "utf8");
writeFileSync(`${lib}README.md`, readme.replace(/(\| --- \| --- \| --- \|\n)(\|.*\n|@@ROWS@@\n)*/, `$1${table.join("\n")}\n`));
execSync("rm -f themequake.zip && zip -q -r -X themequake.zip themequake", { cwd: `${lib}..` });
