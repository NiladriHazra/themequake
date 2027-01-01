/** The made switches of `/themequake/switches`. `size` is how big each is drawn, in hundredths of its tile, and `small` its height in pixels in a header, 34 if left out. `day` and `night` are its tile. */
export const looks = [
  { look: "lever", name: "Lever", text: "A chrome toggle. Flick it, or push it over with your finger.", size: 46, small: 54, day: "#d9d5ca", night: "#161615" },
  { look: "mercury", name: "Mercury", text: "Liquid metal that runs to the other side and pulls itself together.", size: 33, day: "#b4c4d4", night: "#0e131a" },
  { look: "dial", name: "Dial", text: "Turned aluminium with three stops: light, dark, or what the device does.", size: 39, day: "#dcdcd8", night: "#121315" },
  { look: "lamp", name: "Lamp", text: "Milk glass on a brass chain. Press it, or take the chain and pull.", size: 37, small: 54, day: "#e6dcc9", night: "#14110d" },
  { look: "rocker", name: "Rocker", text: "Enamel in a brass frame. One half lies flat, the other stands up.", size: 47, small: 46, day: "#e3a98c", night: "#1c1210" },
  { look: "glass", name: "Glass", text: "A drop of clear glass over three words. Drag it along.", size: 18, day: "#6d93b8", night: "#0a1a33", photo: true },
  { look: "key", name: "Key", text: "One key from a good keyboard. It goes down under your finger and lights up at night.", size: 40, small: 42, day: "#c9d0cc", night: "#121413" },
  { look: "shutter", name: "Shutter", text: "Nine camera blades that close over the light.", size: 44, small: 42, day: "#d8cfc0", night: "#131211" },
  { look: "jelly", name: "Jelly", text: "Soft all the way through. It gives where you press it.", size: 34, day: "#f0d9c4", night: "#0f0d1c" },
  { look: "wheel", name: "Wheel", text: "Roll it with your thumb: light, system, dark.", size: 33, day: "#c3cdbf", night: "#0f1311" },
  { look: "flap", name: "Flap", text: "A leaf from a station board. It drops, and the other word is there.", size: 27, day: "#d8b25c", night: "#17140c" },
  { look: "slide", name: "Slide", text: "The quiet one, for a settings page. Press it or push it across.", size: 30, day: "#dad7e0", night: "#131216" },
];
export type Look = (typeof looks)[number];
