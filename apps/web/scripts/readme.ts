// the table of effects in the README, in the order of the site: bun scripts/readme.ts
import { effects } from "../src/lib/effects";
const file = new URL("../../../README.md", import.meta.url).pathname;
const cell = (e: (typeof effects)[number]) =>
  `<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/${e.id}.js"><img src="apps/web/static/tiles/${e.id}.webp" alt="${e.name}" /></a><br /><b>${e.name}</b><br />${e.line}</td>`;
const rows = Array.from({ length: Math.ceil(effects.length / 3) }, (_, i) => ` <tr>\n${effects.slice(i * 3, i * 3 + 3).map(cell).join("\n")}\n </tr>`);
const old = await Bun.file(file).text();
await Bun.write(file, old.replace(/<table>[\s\S]*?<\/table>/, () => `<table>\n${rows.join("\n")}\n</table>`));
console.log(effects.length, "effects");
