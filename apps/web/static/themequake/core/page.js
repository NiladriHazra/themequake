// what the engine needs to know about the site it runs on, and how to look at its other theme without anybody seeing it

export const site = { button: null, attribute: "class", from: null, speed: 1 };

export const root = () => document.documentElement;
export const isDark = (el = root()) => (site.attribute === "class" ? el.classList.contains("dark") : el.getAttribute(site.attribute) === "dark");
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function paint(el, dark) {
  if (site.attribute === "class") {
    el.classList.toggle("dark", dark);
    el.classList.toggle("light", !dark && el.classList.contains("light"));
  } else el.setAttribute(site.attribute, dark ? "dark" : "light");
  if (el.style.colorScheme) el.style.colorScheme = dark ? "dark" : "light";
}

const freeze = () => {
  const s = document.createElement("style");
  s.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(s);
  return s;
};

/** Changes the theme in one step, with the site's own colour fades held still. */
export function still(change) {
  const s = freeze();
  change();
  void root().offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => s.remove()));
}

/** Reads something from the page as it is in the other theme. Nothing is painted in between. */
export function lookAs(dark, read) {
  const el = root();
  if (isDark() === dark) return read();
  const before = [el.className, el.getAttribute(site.attribute), el.style.colorScheme];
  const s = freeze();
  paint(el, dark);
  try {
    return read();
  } finally {
    el.className = before[0];
    if (site.attribute !== "class") before[1] === null ? el.removeAttribute(site.attribute) : el.setAttribute(site.attribute, before[1]);
    el.style.colorScheme = before[2];
    void el.offsetWidth;
    s.remove();
  }
}

export const buttons = () => (typeof site.button === "string" ? [...document.querySelectorAll(site.button)] : site.button ? [site.button] : []);
export const pressed = (target) => buttons().find((b) => b.contains(target)) || null;

const middle = (el) => {
  const b = el.getBoundingClientRect();
  return [b.x + b.width / 2, b.y + b.height / 2];
};

/** Where an effect starts: "top right", "center", [x, y] in pixels or 0 to 1, an element or a selector. The button when nothing is said. */
export function origin(button, from = site.from) {
  const w = root().clientWidth;
  const h = innerHeight;
  if (Array.isArray(from)) return from.every((v) => v >= 0 && v <= 1) ? [from[0] * w, from[1] * h] : from;
  if (typeof from === "string" && /^(top|bottom|left|right|center)( (left|right))?$/.test(from))
    return [from.includes("left") ? 36 : from.includes("right") ? w - 36 : w / 2, from.includes("top") ? 36 : from.includes("bottom") ? h - 36 : h / 2];
  const el = (typeof from === "string" ? document.querySelector(from) : from) || button || buttons().find((b) => b.getClientRects().length);
  return el ? middle(el) : [w - 36, 36];
}

const bare = (c) => c === "transparent" || /[,/]\s*0\)$/.test(c);

// looking at the page in its other theme makes the browser go over all of it twice. so what was seen is kept for as long as nothing it
// hangs on has changed: what the page and its body are marked with, and the style sheets
const kept = [];
const marks = () => {
  const own = (el) => [...el.attributes].filter((a) => a.name !== site.attribute || a.name === "class").map((a) => `${a.name}=${a.name === "class" ? a.value.split(/\s+/).filter((c) => c !== "dark" && c !== "light").join(" ") : a.name === "style" ? a.value.replace(/color-scheme:[^;]*;?/g, "").trim() : a.value}`);
  const sheets = [...document.styleSheets, ...(document.adoptedStyleSheets || [])].map((s) => {
    try {
      return s.disabled ? "" : s.cssRules.length;
    } catch {
      return s.href;
    }
  });
  return [...own(root()), "|", ...own(document.body), "|", ...sheets, matchMedia("(prefers-color-scheme: dark)").matches, innerWidth].join();
};

/** The colour of the empty page in a theme, as css and as 0..1 numbers. */
export function ground(dark) {
  const other = isDark() !== dark, key = other && marks();
  if (other && kept[+dark]?.key === key) return kept[+dark].is;
  const is = bottom(dark);
  if (other) kept[+dark] = { key, is };
  return is;
}
function bottom(dark) {
  const css = lookAs(dark, () => {
    for (const el of [document.body, root()]) {
      const c = getComputedStyle(el).backgroundColor;
      if (!bare(c)) return c;
    }
    return dark ? "#0a0a0a" : "#ffffff";
  });
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  return { css, rgb: [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255) };
}
