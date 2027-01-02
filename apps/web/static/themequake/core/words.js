// what there is on screen to grab: words (letters, in big headlines), pictures and buttons, in reading order.
// x y hx hy  the middle and half size    ink  true for text    round  corner radius    was next  the surface under the text in each theme

const wordy = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const letters = (s) => (wordy ? [...wordy.segment(s)].map((g) => [g.index, g.segment]) : [...s].map((c, i) => [i, c]));

export function words(w, h, max = 420) {
  const out = [];
  const add = (r, more) => {
    const x = Math.max(1, r.left), y = Math.max(1, r.top), x2 = Math.min(w - 1, r.right), y2 = Math.min(h - 1, r.bottom);
    if (x2 - x < 2 || y2 - y < 5 || y2 - y > h * 0.6) return;
    out.push({ x: (x + x2) / 2, y: (y + y2) / 2, hx: (x2 - x) / 2, hy: (y2 - y) / 2, ink: false, round: 0, ...more });
  };
  const range = document.createRange();
  const text = (n, size) => {
    const s = n.textContent;
    const parts = size > 38 ? letters(s).filter(([, c]) => c.trim()).map(([i, c]) => [i, i + c.length]) : [...s.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length]);
    for (const [a, b] of parts) {
      if (out.length > max * 3) return;
      range.setStart(n, a);
      range.setEnd(n, b);
      for (const r of range.getClientRects()) {
        // the box a browser gives is taller than any letter in it
        const spare = Math.max(0, r.height - size * 1.02);
        add({ left: r.left, right: r.right, top: r.top + spare * 0.85, bottom: r.bottom - spare * 0.15 }, { ink: true, size });
      }
    }
  };
  const walk = (el) => {
    if (el.closest("[data-themequake]")) return;
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.1) return;
    const b = el.getBoundingClientRect();
    if (s.display !== "contents" && el !== document.body && (b.bottom < 0 || b.top > h || b.right < 0 || b.left > w)) return;
    const box = b.width * b.height;
    // a thing is a picture, a button, or any small coloured block with nothing in it
    const paint = !el.firstElementChild && !el.textContent.trim() && box > 500 && (s.backgroundImage !== "none" || !/, 0\)$|transparent/.test(s.backgroundColor));
    if (/^(IMG|SVG|CANVAS|VIDEO|BUTTON|INPUT)$/i.test(el.tagName) || paint) return box < w * h * 0.3 ? add(b, { round: Math.min(parseFloat(s.borderTopLeftRadius) || 0, b.width / 2, b.height / 2) }) : undefined;
    for (const n of el.childNodes) n.nodeType === 1 ? walk(n) : n.nodeType === 3 && n.textContent.trim() && text(n, parseFloat(s.fontSize));
  };
  walk(document.body);
  // text printed on a button or a picture that is lifted whole goes with it
  const whole = out.filter((b) => !b.ink);
  for (let i = out.length; i--; ) {
    const t = out[i];
    if (t.ink && whole.some((b) => Math.abs(t.x - b.x) <= b.hx && Math.abs(t.y - b.y) <= b.hy)) out.splice(i, 1);
  }
  // too much to carry: the small print stays where it is
  if (out.length > max) out.sort((a, b) => b.hx * b.hy - a.hx * a.hy).splice(max);
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Small copies of the pictures, to look colours up in later. */
export const small = (pics, w, h) => pics.map((pic) => {
  const k = Math.min(1, 1100 / w);
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(pic, 0, 0, c.width, c.height);
  return c;
});

/** Looks up the surface each piece of text lies on: the colour there is most of in its box. */
export function surfaces(list, pics, w, h) {
  const k = Math.min(1, 1100 / w);
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  pics.forEach((pic, side) => {
    g.drawImage(pic, 0, 0, c.width, c.height);
    const { data } = g.getImageData(0, 0, c.width, c.height);
    for (const b of list) {
      const seen = new Map();
      let best = 0;
      let at = 0;
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 13; i++) {
          const x = Math.min(c.width - 1, Math.max(0, Math.round((b.x + b.hx * ((i / 6) * 1.1 - 1.1)) * k)));
          const y = Math.min(c.height - 1, Math.max(0, Math.round((b.y + b.hy * ((j / 3) * 1.0 - 1)) * k)));
          const p = (y * c.width + x) * 4;
          const id = ((data[p] >> 3) << 10) | ((data[p + 1] >> 3) << 5) | (data[p + 2] >> 3);
          const n = (seen.get(id) || 0) + 1;
          seen.set(id, n);
          if (n > best) (best = n), (at = p);
        }
      b[side ? "dark" : "light"] = [data[at] / 255, data[at + 1] / 255, data[at + 2] / 255];
    }
  });
  return list;
}
