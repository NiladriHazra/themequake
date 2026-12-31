// films of effects over sample pages, for tiles, artboards and strips. they all share the library's one canvas
import { scene, type Film, type Made, type Pictures } from "$afterdark/index.js";
import { picture, stage } from "$afterdark/core/gl.js";
import { surfaces } from "$afterdark/core/words.js";
import { drawPage, type PageName } from "./pages";

export interface Sample extends Pictures {
  button: [number, number];
}
const kept = new Map<string, Promise<Sample>>();
let fonts: Promise<unknown> | null = null;

const rgb = (c: HTMLCanvasElement) => {
  const d = c.getContext("2d")?.getImageData(2, 2, 1, 1).data;
  return d ? [...d].slice(0, 3).map((v) => v / 255) : [0, 0, 0];
};

export function sample(name: PageName, w: number, h: number, dpr: number): Promise<Sample> {
  const key = [name, w, h, dpr.toFixed(2)].join();
  const have = kept.get(key);
  if (have) return have;
  const made = (async () => {
    await (fonts ||= document.fonts.load('600 40px "Inter"'));
    const { gl } = stage();
    const p = drawPage(name, w, h, dpr);
    return { tex: p.pics.map((c) => picture(gl, c)), rgb: p.pics.map(rgb), w, h, dpr, words: surfaces(p.boxes, p.pics, w, h), button: p.button };
  })();
  kept.set(key, made);
  // zooming makes a new size each time: let the oldest go
  if (kept.size > 14) {
    const [old, p] = kept.entries().next().value!;
    kept.delete(old);
    p.then((s) => s.tex.forEach((t) => stage().gl.deleteTexture(t))).catch(() => {});
  }
  made.catch(() => kept.delete(key));
  return made;
}

export const film = (made: Made, on: Sample, toDark: boolean, from?: [number, number] | null): Promise<Film> =>
  scene(made.fx, made.opts, { ...on, origin: from ? [from[0] * on.w, from[1] * on.h] : on.button, toDark, loose: true });

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
