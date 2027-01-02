# Working on Themequake

- The library is `apps/web/static/themequake`: plain JavaScript modules and WebGL2, no build step and no dependencies. The site in `apps/web` imports those very files, so a change shows on the page at once.
- An effect is a pure picture of one moment, `t` from 0 to 1. Never keep state between frames: it has to play backwards, stop and scrub.
- A heavy effect returns `{ before, draw }` from `scene` in place of one function, see `effects/hammerfall.js`. Models (`tools.x.ahead`) and soft pictures (`aside` with a name) go in `before`, so the big picture is opened once. Both get `base.ago`, the moment the shutter opened, for motion blur. It equals `t` when nothing moves.
- `sh tools/lab/serve.sh` puts the hammer before and after this change on one page at localhost:5182.
- An effect's settings live only in its `controls` object. Defaults, the editor, the types and the generated code all come from it.
- A control can say more for the editor: `group`, `hint` (one sentence), `at`, the moment of the film that shows it best, and for its two example pictures `near`, `eye` and `ends`, or `move` when they have to play to say anything. `unit` is said after the number. `needs: { sheets: 2 }` hides it until that setting is at least that much, for one that would change nothing before. `moments` on the effect names the parts of the film strip. `effects/hammerfall.js` has all of it.
- The editor is `apps/web/src/lib/studio`, at `/studio/<effect>`. It draws with `scene`, never with the page's own run.
- After changing an effect, run `bun run pack`. It rewrites the `.d.ts` files, the effect list and `themequake.zip`. Do not edit those by hand.
- After changing Rust in `engine`, run `sh engine/build.sh`.
- Every effect must still switch the theme with reduced motion on, and in a browser without WebGL2.
- Only add models whose licence allows it, and credit them in `cast/CREDITS.md`.
- Keep `/api/health`: the host checks it. `bun run check-types` must come back with no errors or warnings.
- The home page only loads the effects on show (`src/lib/effects.ts`). The hidden ones are in `src/lib/resting.ts`, which only the editor and the switches page import.
- Hover films are a megabyte or more each: nothing may fetch one before somebody has scrolled to it. The one exception is the card in the middle of the row, which comes in a quiet moment after the opening, and its neighbours wait for it. The headline font is a small cut of Newsreader made by `tools/fonts.py`; a new weight or letter on the home page needs it run again.
- `node tools/live/build.mjs <out dir>` makes the live page as a folder. Publish all of it, not `index.html` alone.
- The npm package is made from the library by `bun run npm` (`tools/npm`, comes out in `tools/npm/dist`). It takes only the effects on show and turns models and physics into modules, so every bundler finds them. Words for npm are in `tools/npm/README.md`. Raise the version in `tools/npm/package.json` for every release: a number can't be used twice.
- The license is MIT with the Commons Clause, so never call it open source or plain MIT. The moving picture at the top of the README is made by `python3 tools/readme/hero.py`.
