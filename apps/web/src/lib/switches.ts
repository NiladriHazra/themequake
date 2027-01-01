/** The made switches of `/themequake/switches`. `size` is how big each is drawn, in hundredths of its tile. `day` and `night` are its tile. */
export const looks = [
  { look: "lever", name: "Lever", text: "A chrome toggle. Flick it, or push it over with your finger.", size: 46, day: "#d9d5ca", night: "#161615" },
  { look: "mercury", name: "Mercury", text: "Liquid metal that runs to the other side and pulls itself together.", size: 33, day: "#b4c4d4", night: "#0e131a" },
  { look: "dial", name: "Dial", text: "Turned aluminium with three stops: light, dark, or what the device does.", size: 39, day: "#dcdcd8", night: "#121315" },
  { look: "lamp", name: "Lamp", text: "Milk glass on a brass chain. Press it, or take the chain and pull.", size: 37, day: "#e6dcc9", night: "#14110d" },
  { look: "rocker", name: "Rocker", text: "The one on the wall, with a light behind its marks.", size: 47, day: "#e3a98c", night: "#1c1210" },
  { look: "glass", name: "Glass", text: "A drop of glass that bends the words under it. Drag it along.", size: 18, day: "#6d93b8", night: "#0a1a33", photo: true },
];
export type Look = (typeof looks)[number];
