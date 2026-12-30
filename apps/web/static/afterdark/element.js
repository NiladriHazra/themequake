import { switchTheme } from "./index.js";
// Wrap a native button to keep keyboard support, styling and focus in the host page.
export class ThemeSwitch extends HTMLElement {
  connectedCallback() {
    this.addEventListener("click", this.play);
  }
  disconnectedCallback() {
    this.removeEventListener("click", this.play);
  }
  play(event) {
    if (event.defaultPrevented) return;
    switchTheme({
      effect: this.getAttribute("effect") || "ink",
      duration: Number(this.getAttribute("duration")),
      origin: event.detail
        ? [event.clientX / innerWidth, event.clientY / innerHeight]
        : [0.5, 0.5],
      apply: (dark) => {
        document.documentElement.dataset.theme = dark ? "dark" : "light";
        this.dispatchEvent(
          new CustomEvent("themechange", { bubbles: true, detail: { dark } }),
        );
      },
    });
  }
}
if (!customElements.get("afterdark-switch"))
  customElements.define("afterdark-switch", ThemeSwitch);
