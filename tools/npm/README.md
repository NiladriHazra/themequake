# Themequake

**Dark mode, but something happens to your page.**

@@COUNT@@ theme transition animations and 15 theme switches. Press your dark mode toggle and the real page breaks like glass, folds into a paper plane or goes down a black hole, and the other theme is underneath. WebGL2, no dependencies, TypeScript types included.

![A few of the effects playing](https://raw.githubusercontent.com/NiladriHazra/themequake/main/docs/themequake.webp)

```sh
npm install themequake
```

Your site needs a dark theme already, switched by a `dark` class on `<html>`. That is what Tailwind, shadcn/ui and next-themes use. [Something else?](#your-own-setup)

## An effect on your own button

### React and Next.js

```jsx
"use client";
import { ThemeButton } from "themequake/react";
import hammerfall from "themequake/effects/hammerfall";

export function Header() {
  return <ThemeButton effect={hammerfall}>Theme</ThemeButton>;
}
```

It takes the [options](#options) below and everything a `<button>` takes.

### Svelte

```svelte
<script>
  import { themequake } from "themequake";
  import hammerfall from "themequake/effects/hammerfall";

  const theme = (button) => themequake(button, { effect: hammerfall }).destroy;
</script>

<button {@attach theme}>Theme</button>
```

### Plain HTML

Nothing to install:

```html
<button id="theme">Theme</button>

<script type="module">
  import { themequake } from "https://cdn.jsdelivr.net/npm/themequake@0.1/index.js";
  import hammerfall from "https://cdn.jsdelivr.net/npm/themequake@0.1/effects/hammerfall.js";

  themequake("#theme", { effect: hammerfall });
</script>
```

## A ready-made switch

It works with a keyboard and a screen reader, remembers the choice, and follows the device until somebody chooses.

In React and Next.js:

```jsx
import { ThemeSwitch } from "themequake/react";

<ThemeSwitch look="lamp" />
```

Everywhere else it is a tag:

```html
<theme-switch look="lamp"></theme-switch>

<script type="module">
  import "themequake/switches";
</script>
```

Play an effect with it, in code that runs in the browser:

```js
import { theme } from "themequake/switches";
import tide from "themequake/effects/tide";

theme.use(tide);
```

Use either a button of your own or these switches on a page. To have both, let your button call `theme.toggle()`.

![Ten of the switches](https://raw.githubusercontent.com/NiladriHazra/themequake/main/docs/switches-light.webp)

| Look | What it is |
| --- | --- |
| `lamp` | a milk glass lamp on a pull chain |
| `shutter` | camera blades that close over the light |
| `mercury` | liquid metal that runs across a groove |
| `dial` | a turned dial: light, system, dark |
| `lever` | a chrome toggle you can flick or push |
| `glass` | a drop of glass over the words light, system and dark |
| `flap` | a leaf from a station board that drops to the other word |
| `wheel` | a thumbwheel: light, system, dark |
| `key` | a keyboard key that goes down. Its word lights up at night |
| `rocker` | an enamel wall switch in a brass frame. Large only, from 64px |
| `button` | plain: a sun that turns into a moon |
| `plain` | plain: a sliding switch |
| `word` | plain: a text link whose letters roll over |
| `three` | plain: light, dark and system side by side. Add `names` to show the words |
| `menu` | plain: light, dark and system behind one button |

| On the tag | What it does |
| --- | --- |
| `style="--switch-size: 32px"` | how big it is. `--switch-text` is the size of `word` |
| `key="d"` | that key changes the theme, but not while somebody is typing. React keeps `key` for itself, so this one is for HTML, Svelte and Vue |
| `label`, `light`, `dark`, `system` | your own words, for other languages |
| `within="#card"` | changes only that part of the page, and saves nothing |

## Effects

Import the ones you use, by file name: `themequake/effects/kintsugi`. The rest never reach your visitors. With Hairline the whole thing is 22 KB gzipped, with Hammerfall 36 KB and another 44 KB of physics, fetched once the page is idle. The heaviest is Joyride: its car is 1.2 MB.

| Name | File | What happens |
| --- | --- | --- |
@@EFFECTS@@

Call an effect to change its settings. Your editor lists them with their ranges:

```js
themequake("#theme", { effect: hammerfall({ pieces: 200, gravity: 0.6 }) });
```

## Options

| Option | What it does |
| --- | --- |
| `effect` | an effect, as it is or with settings |
| `from` | where it starts: `"top right"`, `"center"`, `[x, y]` in pixels or 0 to 1, an element or a selector. The button by default |
| `speed` | 1 is as made, 2 is twice as fast |
| `attribute` | `"class"` puts `dark` on `<html>`, anything else is set to `"dark"` or `"light"` |
| `flip` | changes the theme your own way |

`themequake()` gives back `{ play(from), use(effect), destroy() }`. A second click while it runs turns it round.

### Your own setup

- `data-theme="dark"`: pass `attribute: "data-theme"`.
- next-themes, or your own store: pass `flip: (dark) => setTheme(dark ? "dark" : "light")`.

The choice is saved in `localStorage.theme`. Put this in the `<head>`, so nobody sees a flash of the wrong theme. next-themes does it for you.

```html
<script>
  const t = localStorage.theme;
  if (t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches)
    document.documentElement.classList.add("dark");
</script>
```

## Good to know

- People who ask for reduced motion get the theme change without the show. So does any browser without WebGL2.
- It can be imported on a server. Nothing runs until there is a page.
- Pictures and fonts from another domain only appear in the effect if that domain allows it (CORS). Iframes are left out while it runs, and come back untouched.
- Put `data-themequake` on anything the effect should leave out.

## License

© 2026 [Niladri Hazra](https://github.com/NiladriHazra). MIT with the Commons Clause, see `LICENSE`: free in any site or app, also paid ones. You may not sell the components themselves.

## Credits

Page capture started from [theme-fx](https://github.com/SiddDevZ/theme-fx) by Sid, MIT (`LICENSE-theme-fx`). The car in Joyride is by Martin Trafas, CC-BY-4.0, and the rock in Meteor is by Poly Haven (`CREDITS.md`).
