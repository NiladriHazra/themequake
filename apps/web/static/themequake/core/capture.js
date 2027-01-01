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

async function inline(text, base) {
  const jobs = [];
  text.replace(URLS, (all, a, b, c) => {
    const u = a || b || c;
    if (!/^(data:|#)/.test(u)) jobs.push([all, u]);
  });
  for (const [all, u] of jobs) {
    const data = await dataUrl(new URL(u, base).href);
    if (data) text = text.replaceAll(all, `url("${data}")`);
  }
  return text;
}

// asked for its rules, chrome loses the value of "font: 16px var(--sans)" once a longhand follows it, so such a sheet is read as it was written
const LOST = /[\w-]+: ;/;
const written = (sheet) => (sheet.href ? fetch(sheet.href).then((r) => (r.ok ? r.text() : "")).catch(() => "") : Promise.resolve(sheet.ownerNode?.textContent || ""));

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
  const key = `${sheets.map((s) => s.cssRules.length)}|${[...loaded]}`;
  if (key === css.key) return css.text;
  const out = [];
  for (const sheet of sheets) {
    const base = sheet.href || location.href;
    const faces = [];
    const rules = [];
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) rules.push(rule.cssText);
      else if (loaded.has(`${plain(rule.style.getPropertyValue("font-family"))}|${rule.style.getPropertyValue("unicode-range") || "U+0-10FFFF"}`)) faces.push(rule.cssText);
    }
    let text = rules.join("\n");
    if (LOST.test(text)) {
      const raw = await written(sheet);
      if (raw && !raw.includes("@import")) text = raw.replace(/@font-face\s*{[^}]*}/g, "");
    }
    for (const part of [...faces, text]) out.push(part.includes("url(") ? await inline(part, base) : part);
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

async function copy(h) {
  const live = [...document.body.querySelectorAll("*")];
  const body = document.body.cloneNode(true);
  const twin = [...body.querySelectorAll("*")];
  const jobs = [];
  live.forEach((el, i) => {
    const c = twin[i];
    const tag = el.tagName;
    if (tag === "IMG") {
      c.removeAttribute("srcset");
      c.removeAttribute("loading");
      if (!here(el, h)) {
        const b = el.getBoundingClientRect();
        if (b.width) (c.style.width = `${b.width}px`), (c.style.height = `${b.height}px`);
        c.removeAttribute("src");
      } else jobs.push(dataUrl(el.currentSrc || el.src).then((d) => d && c.setAttribute("src", d)));
    } else if (tag === "CANVAS" && !("themequake" in el.dataset)) {
      const img = document.createElement("img");
      for (const a of el.attributes) if (!["width", "height"].includes(a.name)) img.setAttribute(a.name, a.value);
      const b = el.getBoundingClientRect();
      if (!el.style.width) img.style.width = `${el.offsetWidth || b.width}px`;
      if (!el.style.height) img.style.height = `${el.offsetHeight || b.height}px`;
      if (b.bottom > 0 && b.top < h)
        try {
          img.src = el.toDataURL();
        } catch {}
      c.replaceWith(img);
    } else if (tag === "VIDEO") {
      // the frame it is on. one from another site cannot be read, and is left out
      const img = document.createElement("img");
      for (const a of el.attributes) if (["class", "id", "style", "width", "height"].includes(a.name)) img.setAttribute(a.name, a.value);
      const b = el.getBoundingClientRect();
      let src = "";
      if (el.readyState > 1 && b.bottom > 0 && b.top < h)
        try {
          const p = document.createElement("canvas");
          p.width = Math.min(el.videoWidth, Math.ceil(b.width * 1.5));
          p.height = Math.round((p.width / el.videoWidth) * el.videoHeight);
          p.getContext("2d").drawImage(el, 0, 0, p.width, p.height);
          src = p.toDataURL("image/jpeg", 0.9);
        } catch {}
      src ? (img.src = src) : (img.style.visibility = "hidden");
      c.replaceWith(img);
    } else if (tag === "INPUT") {
      c.setAttribute("value", el.value);
      c.toggleAttribute("checked", el.checked);
    } else if (tag === "TEXTAREA") c.textContent = el.value;
    if (el.scrollTop || el.scrollLeft) for (const k of c.children) k.style.translate = `${-el.scrollLeft}px ${-el.scrollTop}px`;
    // a copy cannot scroll, so what sticks is put where it stuck
    if (window.scrollY > 0 && getComputedStyle(el).position === "sticky") {
      const y = el.getBoundingClientRect().top;
      const was = el.style.position;
      el.style.position = "static";
      const d = y - el.getBoundingClientRect().top;
      el.style.position = was;
      c.style.position = "relative";
      c.style.top = `${d}px`;
      c.style.bottom = "auto";
    }
  });
  await Promise.all(jobs);
  body.querySelectorAll(SKIP).forEach((n) => n.remove());
  return body;
}

/** Both themes of what is on screen now, as canvases: [light, dark]. */
export async function capture(w, h, dpr) {
  const [text, body] = await Promise.all([styles(), copy(h)]);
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
  const out = [];
  for (const dark of [false, true]) {
    paint(html, dark);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="font-size:${rem}"><rect width="100%" height="100%" fill="${ground(dark).css}"/><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(html)}</foreignObject></svg>`;
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    out.push(c);
  }
  return out;
}
