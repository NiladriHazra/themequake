// what stands on a tile until the switch itself is drawn: a picture of it, and its words on top.
// the browser writes the words, because its letters are its own. they are there as soon as the picture is, and never before
import boxes from "./stills.json";

type Word = [text: string, x: number, y: number, wide: number, high: number, ink: string, much?: number, low?: number];
// each word: its middle and how far it is stretched, in half switch heights, its ink, how strong, and where something covers it from below.
// this is where studio.js draws them. all but the flap are only known by day
const WORDS: Record<string, { size: number; weight: number; gap?: boolean; day: Word[]; night?: Word[] }> = {
  flap: { size: 1.22, weight: 600, gap: true, day: [["Light", 0, 0, 1, 1, "#171614"]], night: [["Dark", 0, 0, 1, 1, "#f2edde"]] },
  glass: { size: 0.6, weight: 500, day: [["Light", -3.193, 0, 1.053, 1.053, "#24231f"], ["System", 0, 0, 1, 1, "#24231f", 0.8], ["Dark", 3.193, 0, 1, 1, "#24231f", 0.8]] },
  "glass-small": { size: 0.68, weight: 500, day: [["Light", -3.193, 0, 1.053, 1.053, "#24231f"], ["System", 0, 0, 1, 1, "#24231f", 0.8], ["Dark", 3.193, 0, 1, 1, "#24231f", 0.8]] },
  key: { size: 0.36, weight: 600, day: [["Light", 0, 0.038, 1.087, 1.087, "#e6ded6"]] },
  rocker: { size: 0.26, weight: 600, day: [["Light", 0, 0.497, 1.01, 1.067, "#be643e"], ["Dark", 0, -0.395, 1.045, 0.9, "#d2cec6"]] },
  wheel: { size: 0.37, weight: 500, day: [["Light", 0, 0, 1.0465, 1.172, "#585652"], ["System", 0, -0.647, 1.023, 0.945, "#86837d", 1, -0.75]] },
  // made smaller until "System" fits, as the live one does
  "wheel-small": { size: 0.73, weight: 500, day: [["Light", 0, 0, 1.0465, 1.044, "#504e4a"]] },
};

const url = (look: string, small: boolean, night: boolean) => `/page/switches/${look}${small ? "-small" : ""}-${night ? "night" : "day"}.webp`;

/** The picture and its words, as markup. `load`: "high" for what a visitor sees first, "low" for the rest, "lazy" for a page where it stands far down. */
export function still(look: string, small: boolean, night: boolean, load: "high" | "low" | "lazy"): string {
  const b = (boxes as Record<string, typeof boxes.lamp>)[look]![small ? 1 : 0]!;
  // in hundredths of half a switch height
  const W = (b.w + b.ax * 2) * 200, H = (b.h + b.ay * 2) * 200, X = W / 2 + b.x * 100, Y = H / 2 - b.y * 100, u = b.zoom * 100;
  const set = WORDS[small && look !== "flap" ? `${look}-small` : look], words = set?.[night ? "night" : "day"] ?? [];
  const write = ([text, x, y, wide, high, ink, much = 1, low]: Word, i: number) => {
    const id = `still-${look}-${small ? "s" : night ? "n" : "l"}-${i}`, line = `<text transform="translate(${X + x * u} ${Y - y * u}) scale(${wide} ${high})" y="${set!.size * u * (/glass/.test(look) ? 0.34 : 0.35)}" font-size="${set!.size * u}" fill="${ink}" opacity="${much}">${text}</text>`;
    // the gap between the two halves of a leaf, or the edge that a word goes behind
    const open = set!.gap ? `M0 0H${W}V${Y - 1.4 * b.zoom}H0ZM0 ${Y + 1.4 * b.zoom}H${W}V${H}H0Z` : low !== undefined ? `M0 0H${W}V${Y - low * u}H0Z` : "";
    return open ? `<clipPath id="${id}"><path d="${open}"/></clipPath><g clip-path="url(#${id})">${line}</g>` : line;
  };
  return `<span class="still ${night ? "night" : "day"}" aria-hidden="true" style="--w:${b.w + b.ax * 2};--h:${b.h + b.ay * 2}"><img src="${url(look, small, night)}" alt="" decoding="sync" ${load === "lazy" ? 'loading="lazy"' : `fetchpriority="${load}"`} onload="this.dataset.in=''">${words.length ? `<svg viewBox="0 0 ${W} ${H}" text-anchor="middle" font-weight="${set!.weight}">${words.map(write).join("")}</svg>` : ""}</span>`;
}
