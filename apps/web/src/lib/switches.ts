/** The made switches of `/themequake/switches`, the strongest first. `size` is how big each is drawn, in hundredths of its tile, and `small` its height in pixels in a header, 34 if left out and 0 if it is not for that size. `day` and `night` are its tile. `off` ones stay in the library and are not shown. */
const all: { look: string; name: string; text: string; size: number; small?: number; day: string; night: string; photo?: boolean; off?: boolean }[] = [
  { look: "lamp", name: "Lamp", text: "Milk glass on a brass chain. Press it, or take the chain and pull.", size: 37, small: 40, day: "#e6dcc9", night: "#14110d" },
  { look: "shutter", name: "Shutter", text: "Nine camera blades that close over the light.", size: 44, small: 40, day: "#d8cfc0", night: "#131211" },
  { look: "mercury", name: "Mercury", text: "Liquid metal that runs to the other side and pulls itself together.", size: 33, day: "#b4c4d4", night: "#0e131a" },
  { look: "dial", name: "Dial", text: "Turned aluminium with three stops: light, dark, or what the device does.", size: 39, small: 36, day: "#dcdcd8", night: "#121315" },
  { look: "lever", name: "Lever", text: "A chrome toggle. Flick it, or push it over with your finger.", size: 46, small: 36, day: "#d9d5ca", night: "#161615" },
  { look: "glass", name: "Glass", text: "A drop of clear glass that bends the page under it. Drag it along.", size: 18, day: "#6d93b8", night: "#0a1a33", photo: true },
  { look: "flap", name: "Flap", text: "A leaf from a station board. It drops, and the other word is there.", size: 27, day: "#d8b25c", night: "#17140c" },
  { look: "wheel", name: "Wheel", text: "Roll it with your thumb: light, system, dark.", size: 33, day: "#c3cdbf", night: "#0f1311" },
  { look: "key", name: "Key", text: "One key from a good keyboard. Its word lights up at night.", size: 40, small: 38, day: "#c9d0cc", night: "#121413" },
  { look: "rocker", name: "Rocker", text: "Enamel in a brass frame. Large only: give it 64 pixels or more.", size: 52, small: 0, day: "#e3a98c", night: "#1c1210" },
  { look: "jelly", name: "Jelly", text: "A light set in clear gel. Press it and it gives under your finger.", size: 42, day: "#e4d3bd", night: "#0f1114", off: true },
  { look: "slide", name: "Slide", text: "The quiet one, for a settings page. Press it or push it across.", size: 30, day: "#dad7e0", night: "#131216", off: true },
];
export const looks = all.filter((l) => !l.off);
/** The ones that are also made for a header. */
export const smalls = looks.filter((l) => l.small !== 0);
export type Look = (typeof all)[number];
