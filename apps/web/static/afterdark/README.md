# Afterdark

Theme switches that take the real page apart. Plain JavaScript and WebGL2, no dependencies, no build step.

```html
<button id="theme">Theme</button>

<script type="module">
  import { afterdark } from "/afterdark/index.js";
  import hammerfall from "/afterdark/effects/hammerfall.js";

  afterdark("#theme", { effect: hammerfall });
</script>
```

Put the `afterdark` folder where your site serves files from. It needs a web server: opening the page as a file will not load modules.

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
| Event Horizon | `event-horizon.js` | A black hole opens under your cursor. The page goes round, and in. |
| Tablecloth | `tablecloth.js` | One hand, one pull, and the page is a sheet of silk leaving the room. |
| Deadweight | `deadweight.js` | Gravity comes back on. Every letter, picture and button drops into a heap. |
| Hammerfall | `hammerfall.js` | A storm hammer hits the glass and your page comes down in pieces. |
| Symbiote | `symbiote.js` | It pours out of the button, grows a face, and eats the page. |
| Nine Lives | `nine-lives.js` | Something behind the page puts a paw through it. |
| Liquid Eclipse | `liquid-eclipse.js` | A drop of glass where the sun and the moon meet, then it floods. |
| Heat Vision | `heat-vision.js` | You look at the page. The page catches fire. |
| Fly Down | `zip.js` | The page was only ever a jacket. Night is what it had on underneath. |
| Downpour | `downpour.js` | The page fogs up behind wet glass. One pass of the wiper and it's night out. |
| Night Shift | `night-shift.js` | Something disturbs the roost. A thousand bats carry the daylight off. |
| Departures | `departures.js` | An old airport board clatters through every wrong page to find the right one. |

Call an effect to change its settings: `hammerfall({ bolts: 6, lightning: "#ff5a3c" })`. The `.d.ts` file beside each one lists them with their ranges.

## Options

| Option | What it does |
| --- | --- |
| `effect` | an effect, as it is or with settings |
| `from` | where it starts: `"top right"`, `"center"`, `[x, y]` in pixels or 0 to 1, an element or a selector. The button by default |
| `speed` | 1 is as made, 2 is twice as fast |
| `attribute` | `"class"` puts `dark` on `<html>`, anything else is set to `"dark"` or `"light"` |
| `flip` | changes the theme your own way |

`afterdark()` gives back `{ play(from), use(effect), destroy() }`. A second click while it runs turns it round.

## Good to know

- People who ask for reduced motion get the theme change without the show. So does any browser without WebGL2.
- Pictures and fonts from another domain only appear in the effect if that domain allows it (CORS).
- Videos and iframes are left out of the picture, so their place is empty while the effect runs. The real ones come back untouched.
- Put `data-afterdark` on anything the effect should leave out.

Page capture started from [theme-fx](https://github.com/SiddDevZ/theme-fx) by Sid, MIT. See `LICENSE-theme-fx`.
