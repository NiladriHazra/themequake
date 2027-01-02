// a picture of the page in either theme, made by the browser itself: the page is copied into an svg and drawn.
// the trick of drawing a site through foreignObject for a theme switch comes from theme-fx by SiddDevZ (MIT, see LICENSE-theme-fx)
import { ground, paint, root } from "./page.js";

const files = new Map();
const dataUrl = (url) => {
  if (!url || url.startsWith("data:")) return Promise.resolve(url);
  if (!files.has(url))
    files.set(
      url,
      fetch(url)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(url))))
        .then((b) => new Promise((ok, no) => {
          const f = new FileReader();
          f.onload = () => ok(f.result);
          f.onerror = no;
          f.readAsDataURL(b);
        }))
        .catch(() => null)
    );
  return files.get(url);
};

const plain = (s) => s.replace(/["']/g, "").trim();
const URLS = /url\((?:"([^"]+)"|'([^']+)'|([^)"']+))\)/g;

// a minifier writes image-set("a.webp" 2x) without the url() around it
const SET = /(image-set\(|,)(\s*)("[^"]*"|'[^']*')(?=\s+(?:[\d.]+(?:x|dppx|dpi)|type\())/g;

// of several sizes of one picture only the one this screen shows goes along: each is a file of its own, and all of it is read for every picture taken
const SIZES = /(?:-webkit-)?image-set\(((?:\s*url\((?:"[^"]*"|'[^']*'|[^)"']*)\)\s*[\d.]+(?:x|dppx)\s*,?)+)\)/g;
const fitting = (all, list) => {
  const each = [...list.matchAll(/url\((?:"[^"]*"|'[^']*'|[^)"']*)\)\s*([\d.]+)(?:x|dppx)/g)].sort((a, b) => a[1] - b[1]);
  return `image-set(${(each.find((m) => +m[1] >= devicePixelRatio) || each.at(-1))[0]})`;
};
async function inline(text, base, idle) {
  text = text.replace(SET, "$1$2url($3)").replace(SIZES, fitting);
  const jobs = [];
  text.replace(URLS, (all, a, b, c) => {
    const u = a || b || c;
    if (!/^(data:|#)/.test(u)) jobs.push([all, u]);
  });
  for (const [all, u] of jobs) {
    const { href } = new URL(u, base);
    // fetched all the same, so it is there once somebody has scrolled to it
    const file = dataUrl(href);
    if (idle.has(href)) continue;
    const data = await file;
    if (data) text = text.replaceAll(all, `url("${data}")`);
  }
  return text;
}

// asked for its rules, chrome loses the value of "font: 16px var(--sans)" once a longhand follows it, so such a sheet is read as it was written
const LOST = /[\w-]+: ;/;
const written = (sheet) => (sheet.href ? fetch(sheet.href).then((r) => (r.ok ? r.text() : "")).catch(() => "") : Promise.resolve(sheet.ownerNode?.textContent || ""));

// the files in the rules that only parts of the page far from here use. a rule that fits nothing now may still fit in the other theme, so it counts as used
function unused(sheets) {
  const used = new Set(), idle = new Set(), h = innerHeight;
  const far = (part) => {
    let all;
    try {
      all = document.querySelectorAll(part.replace(/::?(before|after|marker|placeholder|selection|backdrop|first-line|first-letter)\b/g, ""));
    } catch {}
    return !!all?.length && [...all].every((el) => {
      const b = ((el.getClientRects().length ? el : el.parentElement) || el).getBoundingClientRect();
      return b.bottom < -h / 2 || b.top > h * 1.5;
    });
  };
  const walk = (rules, base, nested) => {
    for (const r of rules) {
      const style = r instanceof CSSStyleRule;
      if (r.cssRules?.length) walk(r.cssRules, base, nested || style);
      const own = r.style?.cssText;
      if (!own || r instanceof CSSFontFaceRule || !/url\(|image-set\(/.test(own)) continue;
      const away = style && !nested && !/[(\[\\]/.test(r.selectorText) && r.selectorText.split(",").every(far);
      own.replace(SET, "$1$2url($3)").replace(URLS, (all, a, b, c) => void (away ? idle : used).add(new URL(a || b || c, base).href));
    }
  };
  for (const s of sheets) walk(s.cssRules, s.href || location.href, false);
  for (const u of used) idle.delete(u);
  return idle;
}

let css = { key: "", text: "" };
async function styles() {
  const sheets = [...document.styleSheets].filter((s) => {
    try {
      return s.cssRules && !s.disabled;
    } catch {
      return false;
    }
  });
  const loaded = new Set();
  document.fonts.forEach((f) => f.status === "loaded" && loaded.add(`${plain(f.family)}|${f.unicodeRange}`));
  const idle = unused(sheets);
  const key = `${sheets.map((s) => s.cssRules.length)}|${[...loaded]}|${devicePixelRatio}|${[...idle]}`;
  if (key === css.key) return css.text;
  const out = [];
  for (const sheet of sheets) {
    const base = sheet.href || location.href;
    const faces = [];
    const rules = [];
    for (const rule of sheet.cssRules) {
      // nothing moves in a picture
      if (rule instanceof CSSKeyframesRule) continue;
      if (!(rule instanceof CSSFontFaceRule)) rules.push(rule.cssText);
      else if (loaded.has(`${plain(rule.style.getPropertyValue("font-family"))}|${rule.style.getPropertyValue("unicode-range") || "U+0-10FFFF"}`)) faces.push(rule.cssText);
    }
    let text = rules.join("\n");
    if (LOST.test(text)) {
      const raw = await written(sheet);
      if (raw && !raw.includes("@import")) text = raw.replace(/@font-face\s*{[^}]*}/g, "");
    }
    for (const part of [...faces, text]) {
      const whole = /url\(|image-set\(/.test(part) ? await inline(part, base, idle) : part;
      // the same again further down has the last word anyway
      const twin = whole.includes("@layer") ? -1 : out.indexOf(whole);
      if (twin >= 0) out.splice(twin, 1);
      out.push(whole);
    }
  }
  // the copy is a nested <html>, so :root would mean the svg around it
  css = { key, text: out.join("\n").replace(/:root/g, "html") };
  return css.text;
}

// only what is on screen. a picture for the other theme is hidden now, so its place is taken from what it sits in
const here = (i, h) => {
  const b = (i.getClientRects().length ? i : i.parentElement).getBoundingClientRect();
  return b.bottom > 0 && b.top < h;
};

export async function warmCapture() {
  await document.fonts.ready;
  await Promise.all([styles(), ...[...document.images].filter((i) => here(i, innerHeight)).map((i) => dataUrl(i.currentSrc || i.src))]);
}

const SKIP = "script,noscript,link,iframe,object,embed,nextjs-portal,vite-error-overlay,[data-themequake]";

// whoever watches the page for changes must not see the ones made here to measure it
export const watcher = { eye: null, note: null };
const unseen = (change) => {
  const { eye, note } = watcher;
  const real = eye?.takeRecords();
  if (real?.length) note(real);
  try {
    return change();
  } finally {
    eye?.takeRecords();
  }
};

// a page can draw on a canvas without anything else showing it. so each one leaves a very small print of itself
let pad = null;
function print(el) {
  pad ||= Object.assign(document.createElement("canvas"), { width: 32, height: 32 }).getContext("2d", { willReadFrequently: true });
  pad.clearRect(0, 0, 32, 32);
  pad.drawImage(el, 0, 0, 32, 32);
  return pad.getImageData(0, 0, 32, 32).data;
}
/** Whether every canvas in the picture still looks the way it did. */
export function unchanged(prints) {
  for (const [el, was] of prints)
    try {
      if (!el.isConnected || !el.width || !el.height) return false;
      const now = print(el);
      for (let i = 0; i < now.length; i++) if (Math.abs(now[i] - was[i]) > 10) return false;
    } catch {}
  return true;
}

/** Copies what is on screen. A part of the page that is somewhere else stays as an empty box of its size, so a long page costs no more than a short one. */
async function copy(w, h) {
  const jobs = [];
  const seen = new WeakSet();
  const prints = new Map();
  const scrolled = window.scrollY > 0;
  const SVG = "http://www.w3.org/2000/svg";
  const later = (img, blob) => jobs.push(blob.then((b) => b && new Promise((ok) => {
    const f = new FileReader();
    f.onload = f.onerror = () => ((img.src = f.result || ""), ok());
    f.readAsDataURL(b);
  })));
  // on screen itself, or anything in it
  const near = new Map();
  const look = (el) => {
    let yes = false;
    const b = el.getBoundingClientRect();
    const on = b.bottom > -40 && b.top < h + 40 && b.right > -40 && b.left < w + 40 && (b.width > 0 || b.height > 0);
    // what the browser has skipped so far stays skipped. looking inside would make it lay all of that out
    if (!on && el.firstElementChild && getComputedStyle(el).contentVisibility === "auto") return near.set(el, false), false;
    for (const c of el.children) if (c.namespaceURI !== SVG || c.tagName === "svg") yes = look(c) || yes;
    yes ||= on;
    near.set(el, yes);
    if (yes) seen.add(el);
    return yes;
  };
  look(document.body);
  const swap = (el, names) => {
    const img = document.createElement("img");
    for (const a of el.attributes) if (names(a.name)) img.setAttribute(a.name, a.value);
    return img;
  };
  const dup = (el) => {
    if (el.matches(SKIP)) return null;
    if (el.namespaceURI === SVG) return el.cloneNode(true);
    const tag = el.tagName;
    const on = near.get(el);
    const b = el.getBoundingClientRect();
    if (tag === "CANVAS") {
      const img = swap(el, (n) => n !== "width" && n !== "height");
      if (!el.style.width) img.style.width = `${el.offsetWidth || b.width}px`;
      if (!el.style.height) img.style.height = `${el.offsetHeight || b.height}px`;
      let ok = false;
      if (b.bottom > 0 && b.top < h && el.width && el.height)
        try {
          later(img, new Promise((r) => el.toBlob(r)));
          prints.set(el, print(el));
          ok = true;
        } catch {}
      // a picture with nothing in it is drawn as an empty box
      if (!ok) img.style.visibility = "hidden";
      return img;
    }
    if (tag === "VIDEO") {
      // the frame it is on. one from another site cannot be read, and is left out
      const img = swap(el, (n) => ["class", "id", "style", "width", "height"].includes(n));
      let ok = false;
      if (el.readyState > 1 && b.bottom > 0 && b.top < h)
        try {
          const p = document.createElement("canvas");
          p.width = Math.min(el.videoWidth, Math.ceil(b.width * 1.5));
          p.height = Math.round((p.width / el.videoWidth) * el.videoHeight);
          p.getContext("2d").drawImage(el, 0, 0, p.width, p.height);
          later(img, new Promise((r) => p.toBlob(r, "image/jpeg", 0.9)));
          ok = true;
        } catch {}
      if (!ok) img.style.visibility = "hidden";
      return img;
    }
    const c = el.cloneNode(false);
    if (tag === "IMG") {
      c.removeAttribute("srcset");
      c.removeAttribute("loading");
      if (!here(el, h)) {
        if (b.width) (c.style.width = `${b.width}px`), (c.style.height = `${b.height}px`);
        c.removeAttribute("src");
      } else jobs.push(dataUrl(el.currentSrc || el.src).then((d) => d && c.setAttribute("src", d)));
      return c;
    }
    if (tag === "INPUT") {
      c.setAttribute("value", el.value);
      c.toggleAttribute("checked", el.checked);
    } else if (tag === "TEXTAREA") {
      c.textContent = el.value;
      return c;
    }
    const s = on || el.firstElementChild ? getComputedStyle(el) : null;
    if (!on && s && el !== document.body && b.height > 0) {
      // only what keeps its children's margins to itself can be emptied without moving its neighbours
      const box = s.contentVisibility === "auto" || /^(flex|grid|flow-root)$/.test(s.display) || (s.display === "block" && (s.overflowY !== "visible" || (parseFloat(s.paddingTop) > 0 && parseFloat(s.paddingBottom) > 0)));
      // transforms change what is measured, so there the real size is asked for
      if (box && el.offsetHeight) {
        const size = (px, whole) => (Math.abs(px - whole) < 1 ? px : whole) + 0.008; // a size is written with six digits and then cut to 1/64, which must not lose a step
        c.style.cssText += `;content-visibility:visible;box-sizing:border-box;width:${size(b.width, el.offsetWidth)}px;height:${size(b.height, el.offsetHeight)}px;min-height:0;max-height:none;flex-shrink:0;`;
        return c;
      }
    }
    if (s?.contentVisibility === "auto") c.style.contentVisibility = "visible";
    for (const n of el.childNodes) {
      const k = n.nodeType === 1 ? dup(n) : n.nodeType === 3 ? n.cloneNode() : null;
      if (k) c.append(k);
    }
    if (el.scrollTop || el.scrollLeft) for (const k of c.children) k.style.translate = `${-el.scrollLeft}px ${-el.scrollTop}px`;
    // a copy cannot scroll, so what sticks is put where it stuck
    if (scrolled && on && s?.position === "sticky") {
      const d = unseen(() => {
        const was = el.style.position;
        el.style.position = "static";
        const at = b.top - el.getBoundingClientRect().top;
        el.style.position = was;
        if (!el.getAttribute("style")) el.removeAttribute("style");
        return at;
      });
      c.style.position = "relative";
      c.style.top = `${d}px`;
      c.style.bottom = "auto";
    }
    return c;
  };
  const body = dup(document.body);
  await Promise.all(jobs);
  return { body, seen, prints };
}

// lets the page have its turn between two pieces of work
export const breathe = () => new Promise((r) => setTimeout(r));

// an address may hold almost anything as it is. spelling out every sign makes it half as long again, and all of it is read on the page's own time
const address = (svg) => `data:image/svg+xml;charset=utf-8,${svg.replace(/[%#\x00-\x1f]|[^\x00-\x7e]+/g, encodeURIComponent)}`;

/**
 * Both themes of what is on screen now, as canvases: [light, dark]. `began` is called when the page is read, with what was on screen still to come in the answer as `seen`.
 * It stops for `breath` between its pieces. `parts` says in how many a picture is drawn: one is quickest, more hold the page up less.
 */
export async function capture(w, h, dpr, began, breath = breathe, parts = () => 1) {
  const text = await styles();
  began?.();
  const { body, seen, prints } = await copy(w, h);
  await breath();
  const html = document.createElementNS("http://www.w3.org/1999/xhtml", "html");
  for (const a of root().attributes) html.setAttribute(a.name, a.value);
  const style = document.createElement("style");
  style.textContent = `${text}
*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}
html,body{background:transparent!important}
html{display:block;height:${h}px;overflow:hidden!important}
body{position:relative;top:${-window.scrollY}px}`;
  html.append(style, body);
  const rem = getComputedStyle(root()).fontSize;
  await breath();
  const fills = [ground(false).css, ground(true).css];
  const out = [];
  for (const dark of [false, true]) {
    await breath();
    paint(html, dark);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="font-size:${rem}"><rect width="100%" height="100%" fill="${fills[+dark]}"/><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(html)}</foreignObject></svg>`;
    const img = new Image();
    const src = address(svg);
    await breath();
    img.src = src;
    await img.decode();
    await breath();
    const c = document.createElement("canvas");
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const g = c.getContext("2d");
    for (let y = 0; y < c.height; ) {
      // whole rows, each drawn just as it is in one go
      const rows = Math.min(c.height - y, Math.ceil(c.height / parts()));
      g.save();
      g.beginPath();
      g.rect(0, y, c.width, rows);
      g.clip();
      g.drawImage(img, 0, 0, c.width, c.height);
      g.restore();
      y += rows;
      if (y < c.height) await breath();
    }
    out.push(c);
  }
  return Object.assign(out, { seen, prints });
}
