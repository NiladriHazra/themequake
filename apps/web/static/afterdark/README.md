# Afterdark

Place this directory in your public folder. Serve over HTTP(S). No npm or framework is required. The default switch changes `data-theme` on `<html>`; style both values with your own CSS.

```html
<style>
  html { color: #111; background: #faf9f5 }
  html[data-theme="dark"] { color: #faf9f5; background: #111 }
</style>
<script type="module" src="/afterdark/element.js"></script>
<afterdark-switch effect="ink">
  <button type="button">Switch theme</button>
</afterdark-switch>
```

Choose `ink`, `cat`, `eclipse`, `tide`, `vortex` or `flock`. The optional `duration` attribute is in milliseconds. The element emits `themechange` with `event.detail.dark`. Persistence is up to your app.

## Custom theme state

```js
import { switchTheme } from '/afterdark/index.js';
await switchTheme({
  effect: 'flock', duration: 1700,
  dark: !document.documentElement.classList.contains('dark'),
  apply: dark => document.documentElement.classList.toggle('dark', dark)
});
```

`apply` replaces the default mutation. It should be synchronous. For ink, `origin` is a normalized viewport coordinate pair, measured from the top left. The returned promise resolves to false for concurrent calls. No motion runs under reduced motion. WebGL effects use a simple Canvas wipe without WebGL. Missing resources or blocked Wasm fall back to an instant switch. The overlay covers the document, not browser top-layer elements such as modal dialogs. The cat asset is only fetched if selected. No screenshots, tracking, external services or runtime dependencies.
