// what you write your site in. picked once, and every copy button follows
import { flavours, type Flavour } from "./code";

class Prefs {
  how = $state<Flavour>("html");
  read() {
    try {
      const was = localStorage.getItem("framework");
      if (flavours.some((f) => f.id === was)) this.how = was as Flavour;
    } catch {}
  }
  set(how: Flavour) {
    this.how = how;
    try {
      localStorage.setItem("framework", how);
    } catch {}
  }
}
export const prefs = new Prefs();
