// <theme-switch look="lever"></theme-switch>
// made objects: lever, rocker, mercury, lamp, key, shutter, slide, jelly, flap, and with a third choice for the device: dial, glass, wheel
// plain ones: button, plain, word, three, menu
import { isMade, isThree, make, markup } from "./made.js";
import { css } from "./style.js";
import { local, theme } from "./theme.js";
export { theme };

const stroke = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const icon = (c, d) => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true" ${stroke}>${d}</svg>`;
const SUN = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>';
const MOON = '<path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8Z"/>';
const DEVICE = '<rect x="3" y="4.5" width="18" height="12" rx="2.2"/><path d="M8.5 20h7"/>';
const TICK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
const WAYS = [["light", SUN], ["dark", MOON], ["system", DEVICE]];
let count = 0;

const safe = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// several switches over the same part of the page share it
const parts = new WeakMap();
const part = (el) => parts.get(el) ?? (parts.set(el, local(el)), parts.get(el));

const draw = {
  button: (id) => `<button type="button" class="tq-button"><svg viewBox="0 0 24 24" aria-hidden="true"><mask id="${id}"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/><circle class="bite" cx="17.2" cy="7.2" r="7.4" fill="#000"/></mask><g mask="url(#${id})"><circle class="disc" cx="12" cy="12" r="8.6" fill="currentColor"/></g><g class="rays" stroke="currentColor" stroke-width="1.9" stroke-linecap="butt">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<line x1="12" y1="4.3" x2="12" y2="1.5" transform="rotate(${i * 45} 12 12)" style="--i:${i}"/>`).join("")}</g></svg></button>`,
  plain: () => `<button type="button" class="tq-slide"><span class="knob">${icon("s", SUN)}${icon("m", MOON)}</span></button>`,
  word: (id, say) => {
    const word = (s, c) => `<span class="${c}">${[...s].map((l, i) => `<i style="--i:${i}">${safe(l)}</i>`).join("")}</span>`;
    return `<button type="button" class="tq-word"><span aria-hidden="true">${word(say.dark, "a")}${word(say.light, "b")}</span></button>`;
  },
  three: (id, say, names) => `<fieldset class="tq-three"><span class="thumb"></span>${WAYS.map(([v, d]) => `<label><input type="radio" name="${id}" value="${v}" aria-label="${safe(say[v])}"><span>${icon("", d)}${names ? safe(say[v]) : ""}</span></label>`).join("")}</fieldset>`,
  menu: (id, say) => `<div class="tq-menu"><button type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}">${icon("s", SUN)}${icon("m", MOON)}</button><div id="${id}" popover role="menu">${WAYS.map(([v, d]) => `<button type="button" role="menuitemradio" tabindex="-1" data-v="${v}">${icon("", d)}${safe(say[v])}${icon("tick", TICK)}</button>`).join("")}</div></div>`,
};

let sheet = null;
const dress = () => {
  if (sheet?.name === theme.attribute && sheet.el.isConnected) return;
  sheet?.el.remove();
  const el = document.createElement("style");
  el.textContent = css(theme.attribute);
  document.head.prepend(el);
  sheet = { el, name: theme.attribute };
};

class ThemeSwitch extends (globalThis.HTMLElement ?? Object) {
  static observedAttributes = ["look", "names", "label", "light", "dark", "system", "within"];
  connectedCallback() {
    this.#follow();
    this.#build();
    this.#off = this.#theme.watch(() => this.#show());
    if (this.getAttribute("key")) addEventListener("keydown", this.#press);
  }
  disconnectedCallback() {
    this.#off?.();
    this.#off = null;
    this.#made?.drop();
    this.#made = null;
    removeEventListener("keydown", this.#press);
  }
  attributeChangedCallback(name, a, b) {
    if (!this.#off || a === b) return;
    if (name === "look") this.#flat = false;
    if (name === "within") this.#off(), this.#follow(), (this.#off = this.#theme.watch(() => this.#show()));
    this.#build();
    this.#show();
  }
  #off = null;
  #made = null;
  #flat = false;
  #theme = theme;
  #part = null;
  // within="#card" changes that part of the page and nothing else
  #follow() {
    const at = this.getAttribute("within");
    const el = at && (this.closest(at) || document.querySelector(at));
    // what belongs to the switch can follow its light: --switch-night goes from 0 to 1 as it does
    this.#part = el || null;
    this.#theme = el ? part(el) : theme;
  }
  // one key for the whole page, but never while somebody is typing
  #press = (e) => {
    if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== this.getAttribute("key").toLowerCase()) return;
    const at = e.composedPath()[0];
    if (at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
    this.#made?.tug();
    this.#theme.toggle(this);
  };
  #build() {
    dress();
    this.#made?.drop();
    this.#made = null;
    const asked = this.getAttribute("look"), made = !this.#flat && isMade(asked);
    // without WebGL2 there is a plain one that does the same
    const look = made || draw[asked] ? asked : isMade(asked) ? (isThree(asked) ? "three" : "plain") : "button";
    const say = { label: this.getAttribute("label") || ((/three|menu/.test(look) || isThree(look)) ? "Theme" : "Dark mode"), light: this.getAttribute("light") || "Light", dark: this.getAttribute("dark") || "Dark", system: this.getAttribute("system") || "System" };
    // a page may have put the markup there already, so that there is something to see before this has loaded. it says if it is a small one
    const small = !!this.firstElementChild?.hasAttribute("data-small");
    const on = this.contains(document.activeElement) && document.activeElement;
    this.innerHTML = made ? markup(look, `tq-switch-${++count}`, say, small) : draw[look](`tq-switch-${++count}`, say, this.hasAttribute("names"));
    if (made) this.#made = make(this.firstElementChild, look, say, (v) => this.#theme.set(v === true ? "dark" : v === false ? "light" : v, this.firstElementChild), () => ((this.#flat = true), this.#part?.style.removeProperty("--switch-night"), this.#build(), this.#show()), this.#part && ((v) => this.#part.style.setProperty("--switch-night", v.toFixed(3))));
    const button = this.querySelector("button");
    if (look === "three" || (made && isThree(look))) {
      const set = this.querySelector("fieldset");
      set.setAttribute("role", "radiogroup");
      set.setAttribute("aria-label", say.label);
      set.onchange = (e) => this.#theme.set(e.target.value, e.target.parentElement);
      // pressing the dial itself moves it on by one
      const grip = set.querySelector(".grip");
      if (grip) grip.onclick = () => this.#theme.set({ light: "system", system: "dark", dark: "light" }[this.#theme.mode], grip);
    } else if (look === "menu") this.#menu(button, this.querySelector("[popover]"), say);
    else {
      button.setAttribute("role", "switch");
      button.setAttribute("aria-label", say.label);
      button.onclick = () => (this.#made?.tug(), this.#theme.toggle(button));
    }
    this.#stay(on);
  }
  // whoever was on it with the keyboard stays on it
  #stay(on) {
    if (on) (this.querySelector(`input[value="${on.value}"]`) ?? this.querySelector("button,input")).focus({ preventScroll: true });
  }
  #menu(button, list, say) {
    button.setAttribute("aria-label", say.label);
    list.setAttribute("aria-label", say.label);
    const items = [...list.children];
    let shut = -1e4;
    const open = (at) => {
      list.showPopover();
      const b = button.getBoundingClientRect(), w = list.offsetWidth, h = list.offsetHeight;
      const right = b.left + w > innerWidth - 8, up = b.bottom + 6 + h > innerHeight - 8 && b.top > h;
      list.style.left = `${Math.max(8, right ? b.right - w : b.left)}px`;
      list.style.top = `${up ? b.top - 6 - h : b.bottom + 6}px`;
      list.style.setProperty("--from", `${up ? "bottom" : "top"} ${right ? "right" : "left"}`);
      (items[at] || items.find((i) => i.dataset.v === this.#theme.mode)).focus();
    };
    // pressing the button while it is open has already closed it by the time the click lands
    button.onclick = () => (performance.now() - shut < 250 ? 0 : open());
    button.onkeydown = (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      open(e.key === "ArrowUp" ? 2 : 0);
    };
    // handing back false here would stop it from opening
    list.onbeforetoggle = (e) => void (e.newState === "closed" && (shut = performance.now()));
    list.ontoggle = (e) => button.setAttribute("aria-expanded", e.newState === "open");
    const gone = () => list.matches(":popover-open") && list.hidePopover();
    list.onkeydown = (e) => {
      const i = items.indexOf(document.activeElement);
      const to = { ArrowDown: i + 1, ArrowUp: i + 2, Home: 0, End: 2 }[e.key];
      if (to !== undefined) e.preventDefault(), items[to % 3].focus();
      else if (e.key === "Tab") gone();
      else if (e.key.length === 1) items.find((n) => n.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
    };
    list.onclick = (e) => {
      const item = e.target.closest("[data-v]");
      if (!item) return;
      gone();
      button.focus({ preventScroll: true });
      this.#theme.set(item.dataset.v, button);
    };
  }
  #show() {
    dress();
    // the picture of the page is taken again only when something here has really changed
    const put = (el, k, v) => el.getAttribute(k) !== v && el.setAttribute(k, v);
    put(this, "data-mode", this.#theme.mode);
    this.querySelectorAll("input").forEach((i) => (i.checked = i.value === this.#theme.mode));
    this.querySelectorAll("[role=menuitemradio]").forEach((i) => put(i, "aria-checked", String(i.dataset.v === this.#theme.mode)));
    this.toggleAttribute("data-dark", this.#theme.dark);
    this.#made?.show(this.#theme.dark, this.#theme.mode);
    const b = this.querySelector("[role=switch]");
    if (b) put(b, "aria-checked", String(this.#theme.dark));
  }
}
if (globalThis.customElements && !customElements.get("theme-switch")) customElements.define("theme-switch", ThemeSwitch);
