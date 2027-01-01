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
| Pop Art | `pop-art.js` | Pow. A comic book burst, then printed dots that grow until they are the other page. |
| Departures | `departures.js` | An old airport board clatters through every wrong page to find the right one. |
| Sundae | `sundae.js` | Strawberry sauce runs down the page, sprinkles and all. Night is the flavour underneath. |
| Spectrum | `spectrum.js` | A laser meets a glass prism. The rainbow sweeps round once and repaints the page. |
| Fly Down | `zip.js` | The page was only ever a jacket. Night is what it had on underneath. |
| Swing Shift | `blind.js` | A chimp grabs the bar and rides the blind down. Three good yanks and it is night. |
| Night Shift | `night-shift.js` | Something disturbs the roost. A thousand bats carry the daylight off. |
| Sundown | `sundown.js` | The sun sinks through the page in rings of colour and pulls the night down after it. |
| Sentinel | `sentinel.js` | A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the pieces let go. |
| Heat Vision | `heat-vision.js` | You look at the page. The page catches fire. |
| Event Horizon | `event-horizon.js` | A black hole swallows your page, shuts, and spits the other one back out. |
| Portal | `portal.js` | Draw a circle in the air with sparks. Step through to the other side. |
| Bubblegum | `bubblegum.js` | A pink bubble swells out of the button, wobbles, and pops. Night was inside it. |
| Soft Focus | `soft-focus.js` | The page drifts out of focus and comes back sharp in the other theme. |
| Liquid Glass | `liquid-glass.js` | A drop of clear glass with the other theme inside. It swells, beads up, and takes the page. |
| Tablecloth | `tablecloth.js` | One hand, one pull, and the page is a sheet of silk leaving the room. |
| Meteor | `meteor.js` | A rock falls right across your page, lands by your switch, and the page burns away from it. |
| Paint Job | `paint-job.js` | A roller goes over the page in fresh strokes, and the paint is the other theme. |
| Symbiote | `symbiote.js` | Black goo swallows your page. Two eyes open in it, and look at you. |
| Iris | `iris.js` | A clean circle opens from the button. Quick enough to use every day. |
| Joyride | `joyride.js` | A little yellow coupe drifts across the page, and night pours out of the tyre smoke. |
| Deadweight | `deadweight.js` | Twenty kilos of iron lands on the page. Everything on it falls off. |
| Moonhop | `moonhop.js` | A rabbit bounds across your words and dives nose first into the night. The splash takes the page. |
| Hammerfall | `hammerfall.js` | A storm hammer hits the glass and your page comes down in pieces. |
| Hyperjump | `hyperjump.js` | Punch it. Every pixel of the page stretches into starlight, and you drop out into the other one. |
| Nine Lives | `nine-lives.js` | Something behind the page puts a paw through it. |
| First Bloom | `first-bloom.js` | Flowers open all over the page, one after another, and night is at the heart of each. |
| Page Turner | `page-turner.js` | The page curls over like the page of a book. Night is the next chapter. |
| Webspinner | `webspinner.js` | A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it. |
| Origami | `origami.js` | The page is a sheet of folded paper, and every fold turns over in one long wave. |
| Downpour | `downpour.js` | The page fogs up behind wet glass. One pass of the wiper and it's night out. |
| Zoomies | `fetch.js` | A puppy you never see tears round your page. Every paw print is a hole into night. |
| Block Drop | `block-drop.js` | Blocks fall, turn and lock together until the stack is the other page. |
| Dusk | `dusk.js` | Warm light passes down the page once and leaves the night behind it. |
| Liquid Eclipse | `liquid-eclipse.js` | A drop of glass where the sun and the moon meet, then it floods. |

Call an effect to change its settings: `hammerfall({ bolts: 6, lightning: "#ff5a3c" })`. The `.d.ts` file beside each one lists them with their ranges.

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
