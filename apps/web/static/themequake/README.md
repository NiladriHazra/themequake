# Themequake

Theme switches that take the real page apart. Plain JavaScript and WebGL2, no dependencies, no build step.

```html
<button id="theme">Theme</button>

<script type="module">
  import { themequake } from "/themequake/index.js";
  import hammerfall from "/themequake/effects/hammerfall.js";

  themequake("#theme", { effect: hammerfall });
</script>
```

Put the `themequake` folder where your site serves files from. It needs a web server: opening the page as a file will not load modules.

Your site needs a dark theme already, switched by a `dark` class on `<html>`. For `data-theme="dark"` pass `attribute: "data-theme"`. For anything else pass `flip: (dark) => yourSetTheme(dark)`.

The choice is saved in `localStorage.theme`. Set it before the page paints, so nobody sees a flash:

```html
<script>
  const t = localStorage.theme;
  if (t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches)
    document.documentElement.classList.add("dark");
</script>
```

## Effects

| Name | File | What happens |
| --- | --- | --- |
| Kintsugi | `kintsugi.js` | Cracks run through the page and fill with gold. Each piece turns over, edged in it, and the seams heal. |
| Ice Over | `ice-over.js` | Frost grows in from the edges, covers the page, then melts clear. |
| Pin Screen | `pin-screen.js` | Thousands of metal pins push through the page, catch the light, and sink under the other one. |
| Day Line | `day-line.js` | The page curves into a planet, and the line between day and night rolls across it. |
| Pop Art | `pop-art.js` | Pow. A comic book burst, then printed dots that grow until they are the other page. |
| Marbling | `marbling.js` | A comb crosses the page, pulls it into marbled paper, and leaves the other theme behind it. |
| Ringfall | `ringfall.js` | The page breaks into the rings of a planet, goes round once and closes up again. |
| Departures | `departures.js` | An old airport board clatters through every wrong page to find the right one. |
| Pour | `pour.js` | The new theme fills the page from below, with a surface that sloshes and settles. |
| Redaction | `redaction.js` | A bar strikes through line after line until the page is gone. Then the bars slide off the new one. |
| Sundae | `sundae.js` | Warm honey runs down the page, clear at its edges and deep where it gathers. |
| Spectrum | `spectrum.js` | A laser meets a glass prism. The rainbow sweeps round once and repaints the page. |
| Window Light | `window-light.js` | The light from a window crosses the page as if a whole day passed. |
| Flip Card | `flip-card.js` | The page lifts off, turns over once and lands. |
| Combination | `combination.js` | The page turns in rings like a safe dial until every ring lines up. |
| Fly Down | `zip.js` | The page was only ever a jacket. Night is what it had on underneath. |
| Swing Shift | `blind.js` | A chimp grabs the bar and rides the blind down. Three good yanks and it is night. |
| Night Shift | `night-shift.js` | Something disturbs the roost. A thousand bats carry the daylight off. |
| Sundown | `sundown.js` | The sun sinks through the page in rings of colour and pulls the night down after it. |
| Contour | `contour.js` | Sheets of cut paper rise like a map, and the top one is the other theme. |
| Poster | `poster.js` | The letters swell, and inked bands of colour pour out of them until the page is a poster. |
| Power Cycle | `power-cycle.js` | An old television goes off and comes back. The picture falls to a line, a spot, an afterglow, then warms up, rolls once and catches. |
| Sentinel | `sentinel.js` | A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the page lets go in heavy pieces. |
| Thunderhead | `thunderhead.js` | Clouds close over the page, and one flash of lightning shows the other theme. |
| Aperture | `aperture.js` | A lens lands on the page and its blades open. What it sees is the other theme. |
| Heat Vision | `heat-vision.js` | You look at the page. The page catches fire. |
| Corridor | `corridor.js` | A page hangs inside the page, and another inside that. You fly through to the last one. |
| Glitch | `glitch.js` | The signal slips for a moment, and the right page locks back in. |
| Split | `split.js` | The page parts down the middle, and the other one is already there. |
| Cube Turn | `cube-turn.js` | The page is one face of a turning block, and the other theme is on the next. |
| Event Horizon | `event-horizon.js` | A black hole swallows your page, draws itself in, and opens again with the other one inside. |
| Louvre | `louvre.js` | Thick slats turn in one wave, with the other theme on their backs and light running over their edges. |
| Radar | `radar.js` | One sweep of a radar beam, and everything it passes glows and turns. |
| Iron Filings | `iron-filings.js` | The page turns to filings that swing along a magnet’s field and settle again. |
| Portal | `portal.js` | Draw a circle in the air with sparks. Step through to the other side. |
| Read Through | `read-through.js` | The theme changes line by line, in the order you would read it. |
| ASCII | `ascii.js` | The page turns into typed characters that scramble and settle. |
| Ticker | `ticker.js` | Every row runs off sideways like tape, with the new page printed behind it. |
| Kaleidoscope | `kaleidoscope.js` | The page folds into mirrors, turns once and unfolds as the other theme. |
| Bubblegum | `bubblegum.js` | A pink bubble swells out of the button, wobbles, and pops. Night was inside it. |
| Soft Focus | `soft-focus.js` | A focus pull runs out from the button, and the page behind it is sharp again in the other theme. |
| Fireflies | `fireflies.js` | Dusk falls, fireflies come out, and each one lights up a little of the other theme. |
| Mercury | `mercury.js` | Liquid metal runs over the page, opens up and drains away in beads. |
| Hairline | `hairline.js` | One thin line of light crosses the page, and the theme has changed behind it. |
| Liquid Glass | `liquid-glass.js` | A drop of clear glass lands on your page and bends it. The other theme wells up inside, and it takes the page. |
| Sheet | `sheet.js` | The old page steps back and dims while the new one comes up over it. |
| Tablecloth | `tablecloth.js` | One hand, one pull, and the page is a sheet of silk leaving the room. |
| Meteor | `meteor.js` | A rock falls right across your page, lands by your switch, and the page burns away from it. |
| Paint Job | `paint-job.js` | A roller goes over the page in fresh strokes, and the paint is the other theme. |
| Symbiote | `symbiote.js` | Black goo runs over your page and clings to every word. Two eyes open in it, and look at you. |
| Neon | `neon.js` | The outlines of the page light up as neon tubes, flicker once and hold. |
| Tone | `tone.js` | The page settles to one quiet tone and rises again in the other theme. |
| Star Chart | `star-chart.js` | Points of the page light up, lines join them, and the sky fills in around them. |
| Basalt | `basalt.js` | The page rises and falls as six-sided stone columns, in one long wave. |
| First Snow | `first-snow.js` | Snow settles over the page until it is white, then one gust clears it. |
| Iris | `iris.js` | The pupil of an eye opens from the button until the page is dark, and narrows back to it in the light. |
| Joyride | `joyride.js` | A little yellow coupe drifts across the page, and night pours out of the tyre smoke. |
| Deadweight | `deadweight.js` | Twenty kilos of iron lands on the page. Everything on it falls off. |
| Liftoff | `liftoff.js` | A rocket climbs through the page, and its painted smoke clears on the other theme. |
| Tide | `tide.js` | A wave slides up the page like a beach and leaves the new theme wet behind it. |
| Moonhop | `moonhop.js` | A rabbit bounds across your words and dives nose first into the night. The splash takes the page. |
| Fluted Glass | `fluted-glass.js` | A heavy pane of ribbed glass slides across and bends one theme into the other. |
| Hammerfall | `hammerfall.js` | A storm hammer hits the glass and your page comes down in pieces. |
| Hyperjump | `hyperjump.js` | Punch it. Every letter stretches into a line of starlight, and the stars shrink back into the other page. |
| Thermal | `thermal.js` | The page through a heat camera: it warms up from the button and cools into the other theme. |
| Nebula | `nebula.js` | A front of glowing gas crosses the page. It loosens into dust on one side and gathers as the other theme on the far side. |
| Nine Lives | `nine-lives.js` | A cat reaches over the top of your page, pats it twice, and rips it into strips. |
| Letterpress | `letterpress.js` | A steel cylinder rolls down the page and prints the other theme deep into the paper. |
| First Bloom | `first-bloom.js` | Flowers open all over the page, one after another, and night is at the heart of each. |
| Caustics | `caustics.js` | A sheet of clear water runs out from the button with the other theme under it, and the light plays in it until it settles. |
| Darkroom | `darkroom.js` | The new page develops slowly out of blank paper under a red light. |
| Carousel | `carousel.js` | A slide projector clicks, goes dark for a beat, and drops the next slide in. |
| Page Turner | `page-turner.js` | The page curls over like the page of a book. Night is the next chapter. |
| Diff | `diff.js` | Old lines go red and slide out, and new lines come in green. |
| Webspinner | `webspinner.js` | A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it. |
| Lava Lamp | `lava-lamp.js` | Warm blobs float up through the page, run together, and leave the other theme. |
| Origami | `origami.js` | Your page creases into a real Miura fold. Tilt it, and the other theme is on the far side of every pleat. |
| Downpour | `downpour.js` | The page fogs up behind wet glass. One pass of the wiper and it's night out. |
| Pixel Settle | `pixel-settle.js` | The page drops to large soft squares and sharpens again. |
| Skyline | `skyline.js` | The page becomes a city at dusk, and its windows light up one by one. |
| Zoomies | `fetch.js` | A puppy you never see tears round your page, and the other theme wells up from every paw print until they meet. |
| Paper Plane | `paper-plane.js` | The page folds itself into a paper plane, one crease at a time, and flies away. |
| Stained Glass | `stained-glass.js` | A rose window leads itself over the page, its panes light up one by one, and then clear one by one. |
| Aurora | `aurora.js` | Curtains of green and violet light move down the page and leave the other theme behind them. |
| Tectonic | `tectonic.js` | The page cracks into plates that drift apart over the light underneath. |
| Clockwork | `clockwork.js` | Interlocking gears cut from the page turn until the other theme clicks into place. |
| Foil | `foil.js` | The page turns to holographic foil under a passing light, and the theme changes along its brightest line. |
| Block Drop | `block-drop.js` | The other page falls in pieces, and every piece knows its place. Fill a row and it is the page. |
| Dusk | `dusk.js` | Warm light passes down the page once and leaves the night behind it. |
| Ink Drop | `ink-drop.js` | Ink sinks through the page in curling plumes, and the other theme is there when it thins. |
| Liquid Eclipse | `liquid-eclipse.js` | A drop of glass where the sun and the moon meet, then it floods. |
| Zipper | `zipper.js` | A zip runs down the middle of the page and it falls open on the other theme. |

Call an effect to change its settings: `hammerfall({ bolts: 6, lightning: "#ff5a3c" })`. The `.d.ts` file beside each one lists them with their ranges.

## Switches

Twelve made like real objects, and five plain ones. Each one works with a keyboard and a screen reader, remembers the choice, and follows the device until somebody chooses.

```html
<theme-switch look="lever"></theme-switch>

<script type="module">
  import "/themequake/switches/index.js";
</script>
```

| Look | What it is |
| --- | --- |
| `lever` | a chrome toggle you can flick or push |
| `mercury` | liquid metal that runs across a groove |
| `rocker` | an enamel wall switch in a brass frame. Large only, from 64px |
| `lamp` | a milk glass lamp on a pull chain |
| `dial` | a turned dial: light, system, dark |
| `glass` | a drop of glass over the words light, system and dark. In Chromium it bends the page under it, elsewhere it is frosted |
| `key` | a keyboard key that goes down. Its word lights up at night |
| `shutter` | camera blades that close over the light |
| `jelly` | a light set in soft gel that gives where you press it |
| `wheel` | a thumbwheel: light, system, dark |
| `flap` | a leaf from a station board that drops to the other word |
| `slide` | a satin button in a channel that lights up |
| `button` | plain: a sun that turns into a moon |
| `plain` | plain: a sliding switch |
| `word` | plain: a text link whose letters roll over |
| `three` | plain: light, dark and system side by side. Add `names` to show the words |
| `menu` | plain: light, dark and system behind one button |

The made ones are drawn with WebGL2 and only while they move. Below 64px each one is drawn in a simpler version made for that size. A browser without WebGL2 gets a plain one instead. With `within`, `--switch-night` on that part of the page goes from 0 to 1 as the switch goes dark, so a background can follow it.

Every switch on the page stays in step, and so do other open tabs. With `system`, nothing is saved and the theme follows the device.

Play an effect on every change, or leave it out and the theme changes at once:

```js
import { theme } from "/themequake/switches/index.js";
import hairline from "/themequake/effects/hairline.js";

theme.use(hairline);
```

| On the tag | What it does |
| --- | --- |
| `key="d"` | that key changes the theme, but not while somebody is typing. Put it on one switch only |
| `label`, `light`, `dark`, `system` | your own words, for other languages |
| `within="#card"` | changes only that part of the page (the nearest match around the switch, or the first on the page), and saves nothing |
| `style="--switch-size: 32px"` | how big it is. `--switch-text` is the size of `word` |
| `style="--switch-ground: #fff"` | the colour behind the chosen part, if your page is tinted |

`theme` also has `mode`, `dark`, `set("light" | "dark" | "system")`, `toggle()` and `watch(callback)`. For `data-theme="dark"` set `theme.attribute = "data-theme"`. Don't point `themequake()` at a `<theme-switch>` as well: `theme.use()` takes its place.

Quiet effects that suit a real product: `hairline`, `iris`, `sheet`, `louvre`, `read-through`, `dusk` and `soft-focus`. They take a second or less.

## Options

| Option | What it does |
| --- | --- |
| `effect` | an effect, as it is or with settings |
| `from` | where it starts: `"top right"`, `"center"`, `[x, y]` in pixels or 0 to 1, an element or a selector. The button by default |
| `speed` | 1 is as made, 2 is twice as fast |
| `attribute` | `"class"` puts `dark` on `<html>`, anything else is set to `"dark"` or `"light"` |
| `flip` | changes the theme your own way |

`themequake()` gives back `{ play(from), use(effect), destroy() }`. A second click while it runs turns it round.

## Good to know

- People who ask for reduced motion get the theme change without the show. So does any browser without WebGL2.
- Pictures and fonts from another domain only appear in the effect if that domain allows it (CORS).
- A video is pictured at the frame it is on, if its domain allows it. Iframes are left out, so their place is empty while the effect runs. The real ones come back untouched.
- Put `data-themequake` on anything the effect should leave out.

Page capture started from [theme-fx](https://github.com/SiddDevZ/theme-fx) by Sid, MIT. See `LICENSE-theme-fx`.

## License

© 2026 [Niladri Hazra](https://github.com/NiladriHazra). MIT with the Commons Clause, see `LICENSE`: free in any site or app, also paid ones. You may not sell the components themselves.
