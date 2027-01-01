/** The ready-made switches of `/themequake/switches`. `size` is how big each is drawn on its tile, in pixels. */
export const looks = [
  { look: "button", name: "Button", text: "The sun draws in its rays and a moon is bitten out of it.", size: 96 },
  { look: "eclipse", name: "Eclipse", text: "The moon slides over the sun and leaves the ring lit.", size: 96 },
  { look: "slide", name: "Slide", text: "The plain one, for a settings row.", size: 68 },
  { look: "sky", name: "Sky", text: "Clouds sink, stars come out.", size: 72 },
  { look: "three", name: "Three", text: "Light, dark, or what the device does.", size: 60 },
  { look: "menu", name: "Menu", text: "The same three choices behind one small button.", size: 60 },
  { look: "word", name: "Word", text: "Letters that roll over, for a footer.", size: 0 },
  { look: "cards", name: "Cards", text: "For a settings page. Each one shows what you will get.", size: 0 },
];
export type Look = (typeof looks)[number];
