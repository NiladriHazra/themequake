# Afterdark

Twelve theme switches that take the real page apart: your words, pictures and buttons get smashed, unzipped, eaten or blown away, and the other theme is underneath.

- **The library**: [apps/web/static/afterdark](apps/web/static/afterdark). Plain JavaScript and WebGL2, no dependencies. Read its [README](apps/web/static/afterdark/README.md) to use it.
- **The site**: `apps/web`, SvelteKit. The wall of effects on `/`, and `/studio/<effect>`, where the effect runs on a full demo page with the controls floating over it. Both run the very files people download. The controls are one small set in `src/lib/kit`; `scripts/bake.py` makes the strips and stills from the effects themselves.
- **The physics**: `engine`, Rust compiled to one 64 KB Wasm file. Shattering glass, falling letters and cloth. Only the effects that need it load it.

## Work on it

```sh
bun install
bun run dev                 # the site
sh engine/build.sh          # after changing Rust (needs the wasm32-unknown-unknown target)
cd apps/web && bun run pack # after changing an effect: writes its types and the zip
bunx svelte-check --threshold warning
```

## How an effect works

Every effect is a pure picture of one moment, `t` from 0 to 1. That is why it can be played, stopped, turned round, scrubbed on a timeline or used as a still. Its settings live in one `controls` object, which feeds the defaults, the editor, the types and the generated code.

## Thanks

Page capture started from [theme-fx](https://github.com/SiddDevZ/theme-fx) by Sid (MIT). Its licence ships with the library.
