import { calm, isDark, origin, paint, pressed, root, site } from "./core/page.js";
export { early, hand, hold, playing, scene, shoot } from "./core/show.js";
export { define } from "./core/show.js";
export { isDark };

const KEY = "theme";

/**
 * Turns a button into a theme switch that takes the page apart.
 *
 *   themequake("#theme", { effect: hammerfall })
 *
 * button     an element or a selector
 * effect     an effect, as it is or with settings: hammerfall({ bolts: 6 })
 * from       where it starts: "top right", "center", [x, y] in pixels or 0 to 1, an element or a selector. The button by default
 * speed      1 is as made, 2 is twice as fast
 * attribute  "class" puts .dark on <html>, anything else is set to "dark" or "light", like "data-theme"
 * flip       changes the theme your own way: (dark) => setTheme(dark ? "dark" : "light")
 */
export function themequake(button, { effect, from = null, speed = 1, attribute = "class", flip } = {}) {
  Object.assign(site, { button, from, speed, attribute });
  const ask = (e) => (typeof e === "function" ? e() : e);
  let current = ask(effect);
  let running = false;

  const change = (dark) => {
    if (flip) return flip(dark);
    paint(root(), dark);
    try {
      localStorage.setItem(KEY, dark ? "dark" : "light");
    } catch {}
  };
  const warm = () => !calm() && current?.warm().catch(() => {});

  async function play(place, el) {
    // a second click while it runs turns it round
    if (current?.turn() || running) return;
    const toDark = !isDark();
    const once = () => isDark() !== toDark && change(toDark);
    if (!current || calm()) return once();
    running = true;
    try {
      await current.play({ toDark, origin: origin(el, place), flip: once });
    } catch (e) {
      console.warn("[themequake]", e);
      once();
    } finally {
      running = false;
    }
  }

  const click = (e) => {
    const el = pressed(e.target);
    if (el) play(undefined, el);
  };
  document.addEventListener("click", click);
  (window.requestIdleCallback || ((f) => setTimeout(f, 400)))(warm, { timeout: 1500 });

  return {
    play,
    use(next) {
      current = ask(next);
      return warm();
    },
    destroy: () => document.removeEventListener("click", click),
  };
}

export default themequake;
