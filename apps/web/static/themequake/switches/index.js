// <theme-switch look="button"></theme-switch>
// looks: button, eclipse, slide, sky, word, three, menu, cards
import { css } from "./style.js";
import { theme } from "./theme.js";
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
// a small picture of a page in each theme
const page = (bg, ink, soft) => `<rect width="160" height="100" fill="${bg}"/><rect x="18" y="20" width="142" height="80" rx="7" fill="${soft}"/><circle cx="32" cy="33" r="4.5" fill="${ink}" opacity=".9"/><rect x="42" y="30.5" width="34" height="5" rx="2.5" fill="${ink}" opacity=".75"/><rect x="28" y="49" width="88" height="4.5" rx="2.25" fill="${ink}" opacity=".32"/><rect x="28" y="60" width="104" height="4.5" rx="2.25" fill="${ink}" opacity=".32"/><rect x="28" y="71" width="62" height="4.5" rx="2.25" fill="${ink}" opacity=".32"/>`;
const DAY = page("#e6e4dd", "#2a2a27", "#ffffff"), NIGHT = page("#0c0c0d", "#f3f1ea", "#232325");

const draw = {
  button: (id) => `<button type="button" class="tq-button"><svg viewBox="0 0 24 24" aria-hidden="true"><mask id="${id}"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/><circle class="bite" cx="17.2" cy="7.2" r="7.4" fill="#000"/></mask><g mask="url(#${id})"><circle class="disc" cx="12" cy="12" r="8.6" fill="currentColor"/></g><g class="rays" stroke="currentColor" stroke-width="1.9" stroke-linecap="butt">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<line x1="12" y1="4.3" x2="12" y2="1.5" transform="rotate(${i * 45} 12 12)" style="--i:${i}"/>`).join("")}</g></svg></button>`,
  eclipse: (id) => `<button type="button" class="tq-eclipse"><svg viewBox="0 0 24 24" aria-hidden="true"><mask id="${id}"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/><circle class="moon" cx="12" cy="12" r="8.3" fill="#000"/></mask><circle cx="12" cy="12" r="9" fill="currentColor" mask="url(#${id})"/><circle class="ring" cx="12" cy="12" r="11.4" fill="none" stroke="currentColor" stroke-width=".9" stroke-dasharray=".9 3.58" stroke-linecap="round"/></svg></button>`,
  slide: () => `<button type="button" class="tq-slide"><span class="knob">${icon("s", SUN)}${icon("m", MOON)}</span></button>`,
  sky: () => {
    const star = (x, y, r, i) => `<path style="--i:${i}" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z"/>`;
    return `<button type="button" class="tq-sky"><svg class="stars" viewBox="0 0 84 40" aria-hidden="true" fill="#fff">${[[13, 12, 3.4], [25, 25, 2.2], [32, 9, 2], [10, 27, 1.7], [40, 19, 2.8], [22, 14, 1.3], [35, 31, 1.6]].map((s, i) => star(...s, i)).join("")}</svg><svg class="clouds" viewBox="0 0 84 40" aria-hidden="true" fill="#fff"><path class="far" d="M26 40a7 7 0 0 1 9-7 8 8 0 0 1 12-4 9 9 0 0 1 13-6 9 9 0 0 1 12-9 9 9 0 0 1 12-5V40Z"/><path d="M32 40a6 6 0 0 1 8-4 8 8 0 0 1 12-3 8 8 0 0 1 12-6 8 8 0 0 1 11-8 8 8 0 0 1 9-3V40Z"/></svg><span class="orb"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#d5dae3"/><g fill="#aab1c0"><circle cx="11" cy="18" r="4.4"/><circle cx="21.5" cy="10" r="2.7"/><circle cx="21" cy="22.5" r="3"/></g><path d="M16 0a16 16 0 0 1 0 32 19 19 0 0 0 9-16A19 19 0 0 0 16 0Z" fill="#0b1030" opacity=".13"/></svg></span></button>`;
  },
  word: (id, say) => {
    const word = (s, c) => `<span class="${c}">${[...s].map((l, i) => `<i style="--i:${i}">${safe(l)}</i>`).join("")}</span>`;
    return `<button type="button" class="tq-word"><span aria-hidden="true">${word(say.dark, "a")}${word(say.light, "b")}</span></button>`;
  },
  three: (id, say, names) => `<fieldset class="tq-three"><span class="thumb"></span>${WAYS.map(([v, d]) => `<label><input type="radio" name="${id}" value="${v}" aria-label="${safe(say[v])}"><span>${icon("", d)}${names ? safe(say[v]) : ""}</span></label>`).join("")}</fieldset>`,
  menu: (id, say) => `<div class="tq-menu"><button type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}">${icon("s", SUN)}${icon("m", MOON)}</button><div id="${id}" popover role="menu">${WAYS.map(([v, d]) => `<button type="button" role="menuitemradio" tabindex="-1" data-v="${v}">${icon("", d)}${safe(say[v])}${icon("tick", TICK)}</button>`).join("")}</div></div>`,
  cards: (id, say) => `<fieldset class="tq-cards">${WAYS.map(([v]) => `<label><input type="radio" name="${id}" value="${v}"><span class="pic"><svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${v === "dark" ? NIGHT : DAY}${v === "system" ? `<clipPath id="${id}c"><path d="M92 0H160V100H68Z"/></clipPath><g clip-path="url(#${id}c)">${NIGHT}</g>` : ""}</svg></span><span class="name">${safe(say[v])}</span></label>`).join("")}</fieldset>`,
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
  static observedAttributes = ["look", "names", "label", "light", "dark", "system"];
  connectedCallback() {
    this.#build();
    this.#off = theme.watch(() => this.#show());
    if (this.getAttribute("key")) addEventListener("keydown", this.#press);
  }
  disconnectedCallback() {
    this.#off?.();
    this.#off = null;
    removeEventListener("keydown", this.#press);
  }
  attributeChangedCallback(_, a, b) {
    if (this.#off && a !== b) this.#build(), this.#show();
  }
  #off = null;
  // one key for the whole page, but never while somebody is typing
  #press = (e) => {
    if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== this.getAttribute("key").toLowerCase()) return;
    const at = e.composedPath()[0];
    if (at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
    theme.toggle(this);
  };
  #build() {
    dress();
    const look = draw[this.getAttribute("look")] ? this.getAttribute("look") : "button";
    const say = { label: this.getAttribute("label") || (/three|menu|cards/.test(look) ? "Theme" : "Dark mode"), light: this.getAttribute("light") || "Light", dark: this.getAttribute("dark") || "Dark", system: this.getAttribute("system") || "System" };
    this.innerHTML = draw[look](`tq-switch-${++count}`, say, this.hasAttribute("names"));
    const button = this.querySelector("button");
    if (look === "three" || look === "cards") {
      const set = this.querySelector("fieldset");
      set.setAttribute("role", "radiogroup");
      set.setAttribute("aria-label", say.label);
      set.onchange = (e) => theme.set(e.target.value, e.target.parentElement);
    } else if (look === "menu") this.#menu(button, this.querySelector("[popover]"), say);
    else {
      button.setAttribute("role", "switch");
      button.setAttribute("aria-label", say.label);
      button.onclick = () => theme.toggle(button);
    }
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
      (items[at] || items.find((i) => i.dataset.v === theme.mode)).focus();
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
      theme.set(item.dataset.v, button);
    };
  }
  #show() {
    dress();
    // the picture of the page is taken again only when something here has really changed
    const put = (el, k, v) => el.getAttribute(k) !== v && el.setAttribute(k, v);
    put(this, "data-mode", theme.mode);
    this.querySelectorAll("input").forEach((i) => (i.checked = i.value === theme.mode));
    this.querySelectorAll("[role=menuitemradio]").forEach((i) => put(i, "aria-checked", String(i.dataset.v === theme.mode)));
    const b = this.querySelector("[role=switch]");
    if (b) put(b, "aria-checked", String(theme.dark));
  }
}
if (globalThis.customElements && !customElements.get("theme-switch")) customElements.define("theme-switch", ThemeSwitch);
