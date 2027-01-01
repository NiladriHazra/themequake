# Themequake

**Dark mode, but something happens to your page.**

44 light and dark theme switches that take the real page apart. Your own words, pictures and buttons get smashed, unzipped, webbed up or swallowed, and the other theme is underneath.

![A few of the effects playing](docs/themequake.webp)

Plain JavaScript and WebGL2. No dependencies, no build step.

## Use it

Copy [`apps/web/static/themequake`](apps/web/static/themequake) into the folder your site serves files from, or unpack [`themequake.zip`](apps/web/static/themequake.zip) there.

```html
<button id="theme">Theme</button>

<script type="module">
  import { themequake } from "/themequake/index.js";
  import hammerfall from "/themequake/effects/hammerfall.js";

  themequake("#theme", { effect: hammerfall });
</script>
```

Your site needs a dark theme already, switched by a `dark` class on `<html>`. The [library README](apps/web/static/themequake/README.md) covers other setups, every option and each effect's settings.

People who ask for reduced motion, and browsers without WebGL2, get the theme change without the show.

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
| `rocker` | an enamel wall switch in a brass frame |
| `lamp` | a milk glass lamp on a pull chain |
| `dial` | a turned dial: light, system, dark |
| `glass` | a drop of glass over the words light, system and dark. In Chromium it bends the page under it |
| `key` | a keyboard key that goes down and lights up at night |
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

The [library README](apps/web/static/themequake/README.md#switches) has the rest. See them all at `/switches` on the site.

## Effects

<table>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/hammerfall.js"><img src="apps/web/static/tiles/hammerfall.webp" alt="Hammerfall" /></a><br /><b>Hammerfall</b><br />A storm hammer hits the glass and your page comes down in pieces.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/event-horizon.js"><img src="apps/web/static/tiles/event-horizon.webp" alt="Event Horizon" /></a><br /><b>Event Horizon</b><br />A black hole swallows your page, draws itself in, and opens again with the other one inside.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/tide.js"><img src="apps/web/static/tiles/tide.webp" alt="Tide" /></a><br /><b>Tide</b><br />A wave slides up the page like a beach and leaves the new theme wet behind it.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/page-turner.js"><img src="apps/web/static/tiles/page-turner.webp" alt="Page Turner" /></a><br /><b>Page Turner</b><br />The page curls over like the page of a book. Night is the next chapter.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/fluted-glass.js"><img src="apps/web/static/tiles/fluted-glass.webp" alt="Fluted Glass" /></a><br /><b>Fluted Glass</b><br />A heavy pane of ribbed glass slides across and bends one theme into the other.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/zip.js"><img src="apps/web/static/tiles/zip.webp" alt="Fly Down" /></a><br /><b>Fly Down</b><br />The page was only ever a jacket. Night is what it had on underneath.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/mercury.js"><img src="apps/web/static/tiles/mercury.webp" alt="Mercury" /></a><br /><b>Mercury</b><br />Liquid metal runs over the page, opens up and drains away in beads.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/paper-plane.js"><img src="apps/web/static/tiles/paper-plane.webp" alt="Paper Plane" /></a><br /><b>Paper Plane</b><br />The page folds itself into a paper plane, one crease at a time, and flies away.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/power-cycle.js"><img src="apps/web/static/tiles/power-cycle.webp" alt="Power Cycle" /></a><br /><b>Power Cycle</b><br />An old television goes off and comes back. The picture falls to a line, a spot, an afterglow, then warms up, rolls once and catches.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/origami.js"><img src="apps/web/static/tiles/origami.webp" alt="Origami" /></a><br /><b>Origami</b><br />Your page creases into a real Miura fold. Tilt it, and the other theme is on the far side of every pleat.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/poster.js"><img src="apps/web/static/tiles/poster.webp" alt="Poster" /></a><br /><b>Poster</b><br />The letters swell, and inked bands of colour pour out of them until the page is a poster.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/aperture.js"><img src="apps/web/static/tiles/aperture.webp" alt="Aperture" /></a><br /><b>Aperture</b><br />A lens lands on the page and its blades open. What it sees is the other theme.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/kintsugi.js"><img src="apps/web/static/tiles/kintsugi.webp" alt="Kintsugi" /></a><br /><b>Kintsugi</b><br />Cracks run through the page and fill with gold. Each piece turns over, edged in it, and the seams heal.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/downpour.js"><img src="apps/web/static/tiles/downpour.webp" alt="Downpour" /></a><br /><b>Downpour</b><br />The page fogs up behind wet glass. One pass of the wiper and it's night out.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/pour.js"><img src="apps/web/static/tiles/pour.webp" alt="Pour" /></a><br /><b>Pour</b><br />The new theme fills the page from below, with a surface that sloshes and settles.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/window-light.js"><img src="apps/web/static/tiles/window-light.webp" alt="Window Light" /></a><br /><b>Window Light</b><br />The light from a window crosses the page as if a whole day passed.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/hairline.js"><img src="apps/web/static/tiles/hairline.webp" alt="Hairline" /></a><br /><b>Hairline</b><br />One thin line of light crosses the page, and the theme has changed behind it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/marbling.js"><img src="apps/web/static/tiles/marbling.webp" alt="Marbling" /></a><br /><b>Marbling</b><br />A comb pulls the page into marbled paper, then the pattern runs back into place.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/stained-glass.js"><img src="apps/web/static/tiles/stained-glass.webp" alt="Stained Glass" /></a><br /><b>Stained Glass</b><br />A rose window leads itself over the page, its panes light up one by one, and then clear one by one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/sundae.js"><img src="apps/web/static/tiles/sundae.webp" alt="Sundae" /></a><br /><b>Sundae</b><br />Warm honey runs down the page, clear at its edges and deep where it gathers.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/combination.js"><img src="apps/web/static/tiles/combination.webp" alt="Combination" /></a><br /><b>Combination</b><br />The page turns in rings like a safe dial until every ring lines up.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/portal.js"><img src="apps/web/static/tiles/portal.webp" alt="Portal" /></a><br /><b>Portal</b><br />Draw a circle in the air with sparks. Step through to the other side.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/nebula.js"><img src="apps/web/static/tiles/nebula.webp" alt="Nebula" /></a><br /><b>Nebula</b><br />A front of glowing gas crosses the page. It loosens into dust on one side and gathers as the other theme on the far side.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/liquid-glass.js"><img src="apps/web/static/tiles/liquid-glass.webp" alt="Liquid Glass" /></a><br /><b>Liquid Glass</b><br />A drop of clear glass with the other theme inside. It swells, beads up, and takes the page.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/liquid-eclipse.js"><img src="apps/web/static/tiles/liquid-eclipse.webp" alt="Liquid Eclipse" /></a><br /><b>Liquid Eclipse</b><br />A drop of glass where the sun and the moon meet, then it floods.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/block-drop.js"><img src="apps/web/static/tiles/block-drop.webp" alt="Block Drop" /></a><br /><b>Block Drop</b><br />The other page falls in pieces, and every piece knows its place. Fill a row and it is the page.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/pin-screen.js"><img src="apps/web/static/tiles/pin-screen.webp" alt="Pin Screen" /></a><br /><b>Pin Screen</b><br />Thousands of metal pins push through the page, catch the light, and sink under the other one.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/hyperjump.js"><img src="apps/web/static/tiles/hyperjump.webp" alt="Hyperjump" /></a><br /><b>Hyperjump</b><br />Punch it. Every letter stretches into a line of starlight, and the stars shrink back into the other page.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/webspinner.js"><img src="apps/web/static/tiles/webspinner.webp" alt="Webspinner" /></a><br /><b>Webspinner</b><br />A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/bubblegum.js"><img src="apps/web/static/tiles/bubblegum.webp" alt="Bubblegum" /></a><br /><b>Bubblegum</b><br />A pink bubble swells out of the button, wobbles, and pops. Night was inside it.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/aurora.js"><img src="apps/web/static/tiles/aurora.webp" alt="Aurora" /></a><br /><b>Aurora</b><br />Curtains of green and violet light move down the page and leave the other theme behind them.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/tablecloth.js"><img src="apps/web/static/tiles/tablecloth.webp" alt="Tablecloth" /></a><br /><b>Tablecloth</b><br />One hand, one pull, and the page is a sheet of silk leaving the room.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/meteor.js"><img src="apps/web/static/tiles/meteor.webp" alt="Meteor" /></a><br /><b>Meteor</b><br />A rock falls right across your page, lands by your switch, and the page burns away from it.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/departures.js"><img src="apps/web/static/tiles/departures.webp" alt="Departures" /></a><br /><b>Departures</b><br />An old airport board clatters through every wrong page to find the right one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/joyride.js"><img src="apps/web/static/tiles/joyride.webp" alt="Joyride" /></a><br /><b>Joyride</b><br />A little yellow coupe drifts across the page, and night pours out of the tyre smoke.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/deadweight.js"><img src="apps/web/static/tiles/deadweight.webp" alt="Deadweight" /></a><br /><b>Deadweight</b><br />Twenty kilos of iron lands on the page. Everything on it falls off.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/heat-vision.js"><img src="apps/web/static/tiles/heat-vision.webp" alt="Heat Vision" /></a><br /><b>Heat Vision</b><br />You look at the page. The page catches fire.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/sentinel.js"><img src="apps/web/static/tiles/sentinel.webp" alt="Sentinel" /></a><br /><b>Sentinel</b><br />A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the pieces let go.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/louvre.js"><img src="apps/web/static/tiles/louvre.webp" alt="Louvre" /></a><br /><b>Louvre</b><br />Thick slats turn in one wave, with the other theme on their backs and light running over their edges.</td>
 </tr>
 <tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/fetch.js"><img src="apps/web/static/tiles/fetch.webp" alt="Zoomies" /></a><br /><b>Zoomies</b><br />A puppy you never see tears round your page, and the other theme wells up from every paw print until they meet.</td>
 </tr>
</table>

## Work on it

You need [Bun](https://bun.sh).

```sh
bun install
bun run dev           # the site, on http://localhost:5173
bun run check-types
bun run pack          # after changing an effect: types, effect list and zip
sh engine/build.sh    # after changing Rust: needs the wasm32-unknown-unknown target
```

| Folder | What is in it |
| --- | --- |
| `apps/web/static/themequake` | the library, the same files people download |
| `apps/web` | the site, in SvelteKit: play an effect on the page, customize it, copy the code |
| `engine` | the physics for breaking glass, falling letters and cloth: Rust, one 70 KB Wasm file that loads only when an effect needs it |
| `tools` | makes the gallery (`tools/tiles/set.py` photographs the pages, `film.mjs` plays each effect over its own), the one-file live page, and packs the 3D models |

Every effect is a pure picture of one moment, `t` from 0 to 1. That is why it can play, stop, turn round or be scrubbed on a timeline.

## Credits

Page capture started from [theme-fx](https://github.com/SiddDevZ/theme-fx) by Sid (MIT, [licence](apps/web/static/themequake/LICENSE-theme-fx)). The 3D models are by other people, mostly CC-BY: [who made what](apps/web/static/themequake/cast/CREDITS.md). Fonts are [Newsreader](apps/web/static/fonts/newsreader-LICENSE.txt) and [Azeret Mono](apps/web/static/fonts/azeret-mono-LICENSE.txt).
