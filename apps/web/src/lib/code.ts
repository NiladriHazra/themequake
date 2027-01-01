import type { Setting } from "$themequake/index.js";
import type { Entry } from "./effects";

export type Flavour = "html" | "react" | "vue" | "svelte";
export const flavours: { id: Flavour; name: string }[] = [
  { id: "html", name: "HTML" },
  { id: "react", name: "React" },
  { id: "vue", name: "Vue" },
  { id: "svelte", name: "Svelte" },
];

export const files: Record<Flavour, string> = { html: "index.html", react: "ThemeButton.jsx", vue: "ThemeButton.vue", svelte: "ThemeButton.svelte" };

/** Only what was changed goes into the code. */
export function call(e: Entry, opts: Record<string, Setting>) {
  const rows = Object.entries(opts).filter(([k, v]) => v !== e.fx.defaults[k]).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  if (!rows.length) return e.code;
  const one = `${e.code}({ ${rows.join(", ")} })`;
  return one.length < 46 ? one : `${e.code}({\n    ${rows.join(",\n    ")},\n  })`;
}

export function code(e: Entry, opts: Record<string, Setting> = {}, from: [number, number] | null = null, how: Flavour = "html") {
  const lines = [`  effect: ${call(e, opts)},`, ...(from ? [`  from: [${from.map((v) => +v.toFixed(2)).join(", ")}],`] : [])];
  const start = (to: string) => `themequake(${to}, {\n${lines.join("\n")}\n})`;
  const imports = `import { themequake } from "/themequake/index.js";\nimport ${e.code} from "/themequake/effects/${e.id}.js";`;
  const deep = (s: string, by: string) => s.replace(/\n/g, `\n${by}`);
  if (how === "react")
    return `import { useEffect, useRef } from "react";\nimport { themequake } from "./themequake/index.js";\nimport ${e.code} from "./themequake/effects/${e.id}.js";\n\nexport function ThemeButton() {\n  const button = useRef(null);\n\n  useEffect(() => {\n    const lights = ${deep(start("button.current"), "    ")};\n    return () => lights.destroy();\n  }, []);\n\n  return <button ref={button}>Theme</button>;\n}`;
  if (how === "vue")
    return `<script setup>\nimport { onMounted, onUnmounted, ref } from "vue";\nimport { themequake } from "./themequake/index.js";\nimport ${e.code} from "./themequake/effects/${e.id}.js";\n\nconst button = ref(null);\nlet lights;\n\nonMounted(() => {\n  lights = ${deep(start("button.value"), "  ")};\n});\nonUnmounted(() => lights.destroy());\n</script>\n\n<template>\n  <button ref="button">Theme</button>\n</template>`;
  if (how === "svelte")
    return `<script>\n  import { themequake } from "$lib/themequake/index.js";\n  import ${e.code} from "$lib/themequake/effects/${e.id}.js";\n\n  const theme = (button) => {\n    const lights = ${deep(start("button"), "    ")};\n    return () => lights.destroy();\n  };\n</script>\n\n<button {@attach theme}>Theme</button>`;
  return `<button id="theme">Theme</button>\n\n<script type="module">\n${deep(`  ${imports}\n\n${start('"#theme"')}`, "  ").replace(/^ {2}(?= {2})/, "").replace(/\n {2}\n/g, "\n\n")};\n</script>`;
}
