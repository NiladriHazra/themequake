import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

const config = {
  preprocess: vitePreprocess(),
  // the site runs the very files people download
  kit: { adapter: adapter(), alias: { $themequake: "static/themequake" } },
};

export default config;
