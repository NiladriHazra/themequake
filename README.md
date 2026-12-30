# Afterdark

Six full-page theme transitions. The entire portable library is in [apps/web/static/afterdark](apps/web/static/afterdark/README.md). The site uses that exact browser module, not a video mockup.

## Architecture

- `engine/lib.rs` is the dependency-free Rust core: seeded noise, easing and flock kinematics. `rustup target add wasm32-unknown-unknown` and `sh engine/build.sh` rebuild the checked-in Wasm.
- `screen.frag` performs domain-warped ink, solar corona, tide and vortex effects. The browser adapter uses Canvas 2D for the flock and segmented cat. It commits the actual theme while covered. This is not a GPU capture of your page.
- `apps/web` hosts the Svelte gallery. Run `bun install`, `bun run dev`, `bun run check-types` and `bun run build` from this folder. Repackage changes from `apps/web/static` with `zip -r afterdark.zip afterdark`.

Ink and long-cat concepts inspired by [Sid's theme switcher](https://x.com/buildwithsid/status/2138200189445997049). Original implementations and newly generated artwork; no frames from the reference are shipped.
