// what the visitor asked for: light, dark, or whatever their device does. every switch on the page reads it from here
import { calm, isDark, paint, root, site } from "../core/page.js";
import { themequake } from "../index.js";

const KEY = "theme";
// it can be imported on a server, where there is nothing to look at yet
const here = typeof window !== "undefined";
const device = here ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };
const followers = new Set();
let player = null;
let heading = null;

const saved = () => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "light" ? v : "system";
  } catch {
    return "system";
  }
};
let mode = here ? saved() : "system";
const wants = () => (mode === "system" ? device.matches : mode === "dark");
const tell = () => followers.forEach((f) => f(theme));

// colour fades on the page are held still for the change, but the switches keep moving
function change(dark) {
  const s = document.createElement("style");
  s.textContent = "*:not(theme-switch,theme-switch *),*:not(theme-switch *)::before,*:not(theme-switch *)::after{transition:none!important}";
  document.head.append(s);
  paint(root(), dark);
  void root().offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => s.remove()));
}

async function go(el) {
  const dark = wants();
  if (heading !== null) {
    // a show is on. asking for the other side turns it round
    if (heading !== dark) (heading = dark), player.play(undefined, el);
    return;
  }
  if (dark === isDark()) return tell();
  if (!player || calm()) return change(dark), tell();
  heading = dark;
  try {
    await player.play(undefined, el);
  } finally {
    heading = null;
    if (wants() !== isDark()) change(wants());
    tell();
  }
}

/** The same thing for one part of the page: it changes only `el`, saves nothing and plays nothing. */
export function local(el) {
  const own = new Set();
  const dark = () => isDark(el);
  let way = dark() ? "dark" : "light";
  const it = {
    get mode() {
      return way;
    },
    get dark() {
      return dark();
    },
    set(next) {
      way = next === "dark" || next === "light" ? next : "system";
      paint(el, way === "system" ? device.matches : way === "dark");
      own.forEach((f) => f(it));
    },
    toggle: () => it.set(dark() ? "light" : "dark"),
    watch(f) {
      own.add(f);
      f(it);
      return () => own.delete(f);
    },
  };
  if (here) device.addEventListener("change", () => way === "system" && own.size && it.set("system"));
  return it;
}

export const theme = {
  /** "light", "dark" or "system". */
  get mode() {
    return mode;
  },
  /** What is on screen now. */
  get dark() {
    return isDark();
  },
  /** Changes it, saves it, and plays the effect from `el` if there is one. */
  set(next, el) {
    mode = next === "dark" || next === "light" ? next : "system";
    try {
      mode === "system" ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, mode);
    } catch {}
    return go(el);
  },
  toggle(el) {
    return theme.set((heading ?? isDark()) ? "light" : "dark", el);
  },
  /** Calls back now and after every change. Gives back a function that stops it. */
  watch(f) {
    followers.add(f);
    f(theme);
    return () => followers.delete(f);
  },
  /** Plays an effect on every change: theme.use(iris), or theme.use(null) for none. Takes the same options as themequake(). */
  use(effect, options = {}) {
    if (options.attribute) theme.attribute = options.attribute;
    if (!effect) return (player?.destroy(), (player = null));
    if (player) return player.use(effect);
    player = themequake(null, { ...options, attribute: site.attribute, effect, flip: (dark) => paint(root(), dark) });
  },
  /** "class" puts .dark on <html>. Anything else is set to "dark" or "light", like "data-theme". */
  get attribute() {
    return site.attribute;
  },
  set attribute(name) {
    site.attribute = name;
  },
};

if (here) {
  device.addEventListener("change", () => mode === "system" && go());
  // another tab changed it
  addEventListener("storage", (e) => {
    if (e.key !== KEY && e.key !== null) return;
    mode = saved();
    if (heading === null && wants() !== isDark()) change(wants());
    tell();
  });
}
