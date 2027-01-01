# Themequake

**Dark mode, but something happens to your page.**

92 light and dark theme switches that take the real page apart. Your own words, pictures and buttons get smashed, unzipped, webbed up or swallowed, and the other theme is underneath.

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

Eight ready-made controls for real products. Each one works with a keyboard and a screen reader, remembers the choice, and follows the device until somebody chooses.

```html
<theme-switch look="button"></theme-switch>

<script type="module">
  import "/themequake/switches/index.js";
</script>
```

| Look | What it is |
| --- | --- |
| `button` | a sun that turns into a moon |
| `eclipse` | the moon slides over the sun |
| `slide` | a plain sliding switch |
| `sky` | a small window: clouds by day, stars by night |
| `word` | a text link whose letters roll over |
| `three` | light, dark and system side by side. Add `names` to show the words |
| `menu` | light, dark and system behind one button |
| `cards` | light, dark and system as pictures, for a settings page |

The [library README](apps/web/static/themequake/README.md#switches) has the rest. See them all at `/switches` on the site.

## Effects

<table>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/hammerfall.js"><img src="apps/web/static/tiles/hammerfall.webp" alt="Hammerfall" /></a><br /><b>Hammerfall</b><br />A storm hammer hits the glass and your page comes down in pieces.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/sundae.js"><img src="apps/web/static/tiles/sundae.webp" alt="Sundae" /></a><br /><b>Sundae</b><br />Strawberry sauce runs down the page, sprinkles and all. Night is the flavour underneath.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/zip.js"><img src="apps/web/static/tiles/zip.webp" alt="Fly Down" /></a><br /><b>Fly Down</b><br />The page was only ever a jacket. Night is what it had on underneath.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/nine-lives.js"><img src="apps/web/static/tiles/nine-lives.webp" alt="Nine Lives" /></a><br /><b>Nine Lives</b><br />Something behind the page puts a paw through it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/symbiote.js"><img src="apps/web/static/tiles/symbiote.webp" alt="Symbiote" /></a><br /><b>Symbiote</b><br />Black goo swallows your page. Two eyes open in it, and look at you.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/liquid-glass.js"><img src="apps/web/static/tiles/liquid-glass.webp" alt="Liquid Glass" /></a><br /><b>Liquid Glass</b><br />A drop of clear glass with the other theme inside. It swells, beads up, and takes the page.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/meteor.js"><img src="apps/web/static/tiles/meteor.webp" alt="Meteor" /></a><br /><b>Meteor</b><br />A rock falls right across your page, lands by your switch, and the page burns away from it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/tide.js"><img src="apps/web/static/tiles/tide.webp" alt="Tide" /></a><br /><b>Tide</b><br />A wave slides up the page like a beach and leaves the new theme wet behind it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/fetch.js"><img src="apps/web/static/tiles/fetch.webp" alt="Zoomies" /></a><br /><b>Zoomies</b><br />A puppy you never see tears round your page. Every paw print is a hole into night.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/skyline.js"><img src="apps/web/static/tiles/skyline.webp" alt="Skyline" /></a><br /><b>Skyline</b><br />The page becomes a city at dusk, and its windows light up one by one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/event-horizon.js"><img src="apps/web/static/tiles/event-horizon.webp" alt="Event Horizon" /></a><br /><b>Event Horizon</b><br />A black hole swallows your page, shuts, and spits the other one back out.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/bubblegum.js"><img src="apps/web/static/tiles/bubblegum.webp" alt="Bubblegum" /></a><br /><b>Bubblegum</b><br />A pink bubble swells out of the button, wobbles, and pops. Night was inside it.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/joyride.js"><img src="apps/web/static/tiles/joyride.webp" alt="Joyride" /></a><br /><b>Joyride</b><br />A little yellow coupe drifts across the page, and night pours out of the tyre smoke.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/kintsugi.js"><img src="apps/web/static/tiles/kintsugi.webp" alt="Kintsugi" /></a><br /><b>Kintsugi</b><br />Fine cracks run through the page, fill with gold, and heal into the other one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/stained-glass.js"><img src="apps/web/static/tiles/stained-glass.webp" alt="Stained Glass" /></a><br /><b>Stained Glass</b><br />Lead lines draw themselves over the page, and the panes light up one by one.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/pop-art.js"><img src="apps/web/static/tiles/pop-art.webp" alt="Pop Art" /></a><br /><b>Pop Art</b><br />Pow. A comic book burst, then printed dots that grow until they are the other page.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/portal.js"><img src="apps/web/static/tiles/portal.webp" alt="Portal" /></a><br /><b>Portal</b><br />Draw a circle in the air with sparks. Step through to the other side.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/star-chart.js"><img src="apps/web/static/tiles/star-chart.webp" alt="Star Chart" /></a><br /><b>Star Chart</b><br />Points of the page light up, lines join them, and the sky fills in around them.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/webspinner.js"><img src="apps/web/static/tiles/webspinner.webp" alt="Webspinner" /></a><br /><b>Webspinner</b><br />A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/tectonic.js"><img src="apps/web/static/tiles/tectonic.webp" alt="Tectonic" /></a><br /><b>Tectonic</b><br />The page cracks into plates that drift apart over the light underneath.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/heat-vision.js"><img src="apps/web/static/tiles/heat-vision.webp" alt="Heat Vision" /></a><br /><b>Heat Vision</b><br />You look at the page. The page catches fire.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/glitch.js"><img src="apps/web/static/tiles/glitch.webp" alt="Glitch" /></a><br /><b>Glitch</b><br />The signal slips for a moment, and the right page locks back in.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/liquid-eclipse.js"><img src="apps/web/static/tiles/liquid-eclipse.webp" alt="Liquid Eclipse" /></a><br /><b>Liquid Eclipse</b><br />A drop of glass where the sun and the moon meet, then it floods.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/ringfall.js"><img src="apps/web/static/tiles/ringfall.webp" alt="Ringfall" /></a><br /><b>Ringfall</b><br />The page breaks into the rings of a planet, goes round once and closes up again.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/pin-screen.js"><img src="apps/web/static/tiles/pin-screen.webp" alt="Pin Screen" /></a><br /><b>Pin Screen</b><br />Thousands of metal pins push through the page, catch the light, and sink under the other one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/moonhop.js"><img src="apps/web/static/tiles/moonhop.webp" alt="Moonhop" /></a><br /><b>Moonhop</b><br />A rabbit bounds across your words and dives nose first into the night. The splash takes the page.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/basalt.js"><img src="apps/web/static/tiles/basalt.webp" alt="Basalt" /></a><br /><b>Basalt</b><br />The page rises and falls as six-sided stone columns, in one long wave.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/downpour.js"><img src="apps/web/static/tiles/downpour.webp" alt="Downpour" /></a><br /><b>Downpour</b><br />The page fogs up behind wet glass. One pass of the wiper and it's night out.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/pour.js"><img src="apps/web/static/tiles/pour.webp" alt="Pour" /></a><br /><b>Pour</b><br />The new theme fills the page from below, with a surface that sloshes and settles.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/fluted-glass.js"><img src="apps/web/static/tiles/fluted-glass.webp" alt="Fluted Glass" /></a><br /><b>Fluted Glass</b><br />A heavy pane of ribbed glass slides across and bends one theme into the other.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/hyperjump.js"><img src="apps/web/static/tiles/hyperjump.webp" alt="Hyperjump" /></a><br /><b>Hyperjump</b><br />Punch it. Every pixel of the page stretches into starlight, and you drop out into the other one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/deadweight.js"><img src="apps/web/static/tiles/deadweight.webp" alt="Deadweight" /></a><br /><b>Deadweight</b><br />Twenty kilos of iron lands on the page. Everything on it falls off.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/foil.js"><img src="apps/web/static/tiles/foil.webp" alt="Foil" /></a><br /><b>Foil</b><br />The page tilts like holographic foil, and the sheen carries the change across.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/kaleidoscope.js"><img src="apps/web/static/tiles/kaleidoscope.webp" alt="Kaleidoscope" /></a><br /><b>Kaleidoscope</b><br />The page folds into mirrors, turns once and unfolds as the other theme.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/nebula.js"><img src="apps/web/static/tiles/nebula.webp" alt="Nebula" /></a><br /><b>Nebula</b><br />The page loosens into glowing dust, drifts, and gathers into the other one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/iris.js"><img src="apps/web/static/tiles/iris.webp" alt="Iris" /></a><br /><b>Iris</b><br />A clean circle opens from the button. Quick enough to use every day.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/clockwork.js"><img src="apps/web/static/tiles/clockwork.webp" alt="Clockwork" /></a><br /><b>Clockwork</b><br />Interlocking gears cut from the page turn until the other theme clicks into place.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/origami.js"><img src="apps/web/static/tiles/origami.webp" alt="Origami" /></a><br /><b>Origami</b><br />The page is a sheet of folded paper, and every fold turns over in one long wave.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/neon.js"><img src="apps/web/static/tiles/neon.webp" alt="Neon" /></a><br /><b>Neon</b><br />The outlines of the page light up as neon tubes, flicker once and hold.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/block-drop.js"><img src="apps/web/static/tiles/block-drop.webp" alt="Block Drop" /></a><br /><b>Block Drop</b><br />Blocks fall, turn and lock together until the stack is the other page.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/power-cycle.js"><img src="apps/web/static/tiles/power-cycle.webp" alt="Power Cycle" /></a><br /><b>Power Cycle</b><br />The screen shrinks to a line, then a dot, then switches back on.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/paint-job.js"><img src="apps/web/static/tiles/paint-job.webp" alt="Paint Job" /></a><br /><b>Paint Job</b><br />A roller goes over the page in fresh strokes, and the paint is the other theme.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/iron-filings.js"><img src="apps/web/static/tiles/iron-filings.webp" alt="Iron Filings" /></a><br /><b>Iron Filings</b><br />The page turns to filings that swing along a magnet’s field and settle again.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/tablecloth.js"><img src="apps/web/static/tiles/tablecloth.webp" alt="Tablecloth" /></a><br /><b>Tablecloth</b><br />One hand, one pull, and the page is a sheet of silk leaving the room.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/ink-drop.js"><img src="apps/web/static/tiles/ink-drop.webp" alt="Ink Drop" /></a><br /><b>Ink Drop</b><br />Ink falls into clear water and unfolds in slow clouds until it fills the page.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/ascii.js"><img src="apps/web/static/tiles/ascii.webp" alt="ASCII" /></a><br /><b>ASCII</b><br />The page turns into typed characters that scramble and settle.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/first-bloom.js"><img src="apps/web/static/tiles/first-bloom.webp" alt="First Bloom" /></a><br /><b>First Bloom</b><br />Flowers open all over the page, one after another, and night is at the heart of each.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/sundown.js"><img src="apps/web/static/tiles/sundown.webp" alt="Sundown" /></a><br /><b>Sundown</b><br />The sun sinks through the page in rings of colour and pulls the night down after it.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/day-line.js"><img src="apps/web/static/tiles/day-line.webp" alt="Day Line" /></a><br /><b>Day Line</b><br />The page curves into a planet, and the line between day and night rolls across it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/spectrum.js"><img src="apps/web/static/tiles/spectrum.webp" alt="Spectrum" /></a><br /><b>Spectrum</b><br />A laser meets a glass prism. The rainbow sweeps round once and repaints the page.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/first-snow.js"><img src="apps/web/static/tiles/first-snow.webp" alt="First Snow" /></a><br /><b>First Snow</b><br />Snow settles over the page until it is white, then one gust clears it.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/departures.js"><img src="apps/web/static/tiles/departures.webp" alt="Departures" /></a><br /><b>Departures</b><br />An old airport board clatters through every wrong page to find the right one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/marbling.js"><img src="apps/web/static/tiles/marbling.webp" alt="Marbling" /></a><br /><b>Marbling</b><br />A comb pulls the page into marbled paper, then the pattern runs back into place.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/ticker.js"><img src="apps/web/static/tiles/ticker.webp" alt="Ticker" /></a><br /><b>Ticker</b><br />Every row runs off sideways like tape, with the new page printed behind it.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/page-turner.js"><img src="apps/web/static/tiles/page-turner.webp" alt="Page Turner" /></a><br /><b>Page Turner</b><br />The page curls over like the page of a book. Night is the next chapter.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/cube-turn.js"><img src="apps/web/static/tiles/cube-turn.webp" alt="Cube Turn" /></a><br /><b>Cube Turn</b><br />The page is one face of a turning block, and the other theme is on the next.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/night-shift.js"><img src="apps/web/static/tiles/night-shift.webp" alt="Night Shift" /></a><br /><b>Night Shift</b><br />Something disturbs the roost. A thousand bats carry the daylight off.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/darkroom.js"><img src="apps/web/static/tiles/darkroom.webp" alt="Darkroom" /></a><br /><b>Darkroom</b><br />The new page develops slowly out of blank paper under a red light.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/blind.js"><img src="apps/web/static/tiles/blind.webp" alt="Swing Shift" /></a><br /><b>Swing Shift</b><br />A chimp grabs the bar and rides the blind down. Three good yanks and it is night.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/louvre.js"><img src="apps/web/static/tiles/louvre.webp" alt="Louvre" /></a><br /><b>Louvre</b><br />Tall slats turn together in a quick wave, with the other theme on their backs.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/ice-over.js"><img src="apps/web/static/tiles/ice-over.webp" alt="Ice Over" /></a><br /><b>Ice Over</b><br />Frost grows in from the edges, covers the page, then melts clear.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/sentinel.js"><img src="apps/web/static/tiles/sentinel.webp" alt="Sentinel" /></a><br /><b>Sentinel</b><br />A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the pieces let go.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/combination.js"><img src="apps/web/static/tiles/combination.webp" alt="Combination" /></a><br /><b>Combination</b><br />The page turns in rings like a safe dial until every ring lines up.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/carousel.js"><img src="apps/web/static/tiles/carousel.webp" alt="Carousel" /></a><br /><b>Carousel</b><br />A slide projector clicks, goes dark for a beat, and drops the next slide in.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/aperture.js"><img src="apps/web/static/tiles/aperture.webp" alt="Aperture" /></a><br /><b>Aperture</b><br />Camera blades close over the page and open on the other one.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/window-light.js"><img src="apps/web/static/tiles/window-light.webp" alt="Window Light" /></a><br /><b>Window Light</b><br />The light from a window crosses the page as if a whole day passed.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/aurora.js"><img src="apps/web/static/tiles/aurora.webp" alt="Aurora" /></a><br /><b>Aurora</b><br />Curtains of green and violet light move down the page and leave the other theme behind them.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/diff.js"><img src="apps/web/static/tiles/diff.webp" alt="Diff" /></a><br /><b>Diff</b><br />Old lines go red and slide out, and new lines come in green.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/corridor.js"><img src="apps/web/static/tiles/corridor.webp" alt="Corridor" /></a><br /><b>Corridor</b><br />A page hangs inside the page, and another inside that. You fly through to the last one.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/radar.js"><img src="apps/web/static/tiles/radar.webp" alt="Radar" /></a><br /><b>Radar</b><br />One sweep of a radar beam, and everything it passes glows and turns.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/letterpress.js"><img src="apps/web/static/tiles/letterpress.webp" alt="Letterpress" /></a><br /><b>Letterpress</b><br />The ink lifts off, the next page is pressed into thick paper, and fresh ink comes up.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/lava-lamp.js"><img src="apps/web/static/tiles/lava-lamp.webp" alt="Lava Lamp" /></a><br /><b>Lava Lamp</b><br />Warm blobs float up through the page, run together, and leave the other theme.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/thermal.js"><img src="apps/web/static/tiles/thermal.webp" alt="Thermal" /></a><br /><b>Thermal</b><br />The page through a heat camera: it warms up from the button and cools into the other theme.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/caustics.js"><img src="apps/web/static/tiles/caustics.webp" alt="Caustics" /></a><br /><b>Caustics</b><br />Clear water covers the page, light ripples across it, and it drains to the other theme.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/fireflies.js"><img src="apps/web/static/tiles/fireflies.webp" alt="Fireflies" /></a><br /><b>Fireflies</b><br />Dusk falls, fireflies come out, and each one lights up a little of the other theme.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/contour.js"><img src="apps/web/static/tiles/contour.webp" alt="Contour" /></a><br /><b>Contour</b><br />Sheets of cut paper rise like a map, and the top one is the other theme.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/paper-plane.js"><img src="apps/web/static/tiles/paper-plane.webp" alt="Paper Plane" /></a><br /><b>Paper Plane</b><br />The page folds itself into a paper plane, one crease at a time, and flies away.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/zipper.js"><img src="apps/web/static/tiles/zipper.webp" alt="Zipper" /></a><br /><b>Zipper</b><br />A zip runs down the middle of the page and it falls open on the other theme.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/poster.js"><img src="apps/web/static/tiles/poster.webp" alt="Poster" /></a><br /><b>Poster</b><br />The letters swell, and inked bands of colour pour out of them until the page is a poster.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/liftoff.js"><img src="apps/web/static/tiles/liftoff.webp" alt="Liftoff" /></a><br /><b>Liftoff</b><br />A rocket climbs through the page, and its painted smoke clears on the other theme.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/redaction.js"><img src="apps/web/static/tiles/redaction.webp" alt="Redaction" /></a><br /><b>Redaction</b><br />A bar strikes through line after line until the page is gone. Then the bars slide off the new one.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/mercury.js"><img src="apps/web/static/tiles/mercury.webp" alt="Mercury" /></a><br /><b>Mercury</b><br />Liquid metal runs over the page, opens up and drains away in beads.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/pixel-settle.js"><img src="apps/web/static/tiles/pixel-settle.webp" alt="Pixel Settle" /></a><br /><b>Pixel Settle</b><br />The page drops to large soft squares and sharpens again.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/split.js"><img src="apps/web/static/tiles/split.webp" alt="Split" /></a><br /><b>Split</b><br />The page parts down the middle, and the other one is already there.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/dusk.js"><img src="apps/web/static/tiles/dusk.webp" alt="Dusk" /></a><br /><b>Dusk</b><br />Warm light passes down the page once and leaves the night behind it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/thunderhead.js"><img src="apps/web/static/tiles/thunderhead.webp" alt="Thunderhead" /></a><br /><b>Thunderhead</b><br />Clouds close over the page, and one flash of lightning shows the other theme.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/soft-focus.js"><img src="apps/web/static/tiles/soft-focus.webp" alt="Soft Focus" /></a><br /><b>Soft Focus</b><br />The page drifts out of focus and comes back sharp in the other theme.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/sheet.js"><img src="apps/web/static/tiles/sheet.webp" alt="Sheet" /></a><br /><b>Sheet</b><br />The old page steps back and dims while the new one comes up over it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/flip-card.js"><img src="apps/web/static/tiles/flip-card.webp" alt="Flip Card" /></a><br /><b>Flip Card</b><br />The page lifts off, turns over once and lands.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/hairline.js"><img src="apps/web/static/tiles/hairline.webp" alt="Hairline" /></a><br /><b>Hairline</b><br />One thin line of light crosses the page, and the theme has changed behind it.</td>
</tr>
<tr>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/read-through.js"><img src="apps/web/static/tiles/read-through.webp" alt="Read Through" /></a><br /><b>Read Through</b><br />The theme changes line by line, in the order you would read it.</td>
<td width="33%" valign="top"><a href="apps/web/static/themequake/effects/tone.js"><img src="apps/web/static/tiles/tone.webp" alt="Tone" /></a><br /><b>Tone</b><br />The page settles to one quiet tone and rises again in the other theme.</td>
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
