# Working on Themequake

- The library is `apps/web/static/themequake`: plain JavaScript modules and WebGL2, no build step and no dependencies. The site in `apps/web` imports those very files, so a change shows on the page at once.
- An effect is a pure picture of one moment, `t` from 0 to 1. Never keep state between frames: it has to play backwards, stop and scrub.
- An effect's settings live only in its `controls` object. Defaults, the editor, the types and the generated code all come from it.
- After changing an effect, run `bun run pack`. It rewrites the `.d.ts` files, the effect list and `themequake.zip`. Do not edit those by hand.
- After changing Rust in `engine`, run `sh engine/build.sh`.
- Every effect must still switch the theme with reduced motion on, and in a browser without WebGL2.
- Only add models whose licence allows it, and credit them in `cast/CREDITS.md`.
- Keep `/api/health`: the host checks it. `bun run check-types` must come back with no errors or warnings.
