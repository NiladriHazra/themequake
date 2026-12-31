<script lang="ts">
  // every effect at once. each tile rests on its best moment; one at a time plays both ways, and the one under your hand always does
  import { onMount } from "svelte";
  import { playing, type Film } from "$afterdark/index.js";
  import { effects, type Entry } from "$lib/effects";
  import { calm, film, sample } from "$lib/films";
  import { lights } from "$lib/lights.svelte";

  const W = 1280;
  const H = 800;
  interface Tile {
    e: Entry;
    canvas?: HTMLCanvasElement;
    poster?: HTMLCanvasElement;
    seen: boolean;
    failed?: boolean;
  }
  const tiles: Tile[] = effects.map((e) => ({ e, seen: false }));
  let live = $state("");
  let night = $state(false);

  let hand: Tile | null = null;
  let act: { tile: Tile; films: [Film, Film]; dark: boolean; t: number; dir: 1 | -1; rest: number; turns: number } | null = null;
  let turn = -1;
  let busy = false;
  let pause = 0.6;
  let gone = false;

  const scale = (c: HTMLCanvasElement) => Math.min(1, Math.max(0.3, (c.clientWidth * Math.min(devicePixelRatio, 2)) / W));
  const show = (tile: Tile, f: Film, t: number) => {
    const c = tile.canvas?.getContext("2d");
    if (!c) return;
    f(t);
    f.onto(c);
  };
  async function poster(tile: Tile) {
    if (!tile.canvas) return;
    const f = await film(tile.e.fx(), await sample(tile.e.page, W, H, scale(tile.canvas)), true);
    show(tile, f, tile.e.best);
    f.free();
    const copy = document.createElement("canvas");
    copy.width = tile.canvas.width;
    copy.height = tile.canvas.height;
    copy.getContext("2d")?.drawImage(tile.canvas, 0, 0);
    tile.poster = copy;
  }
  function rest() {
    if (!act) return;
    const { tile, films } = act;
    films.forEach((f) => f.free());
    if (tile.poster && tile.canvas) {
      const c = tile.canvas.getContext("2d");
      c?.clearRect(0, 0, tile.canvas.width, tile.canvas.height);
      c?.drawImage(tile.poster, 0, 0, tile.canvas.width, tile.canvas.height);
    }
    act = null;
    live = "";
  }
  async function wake(tile: Tile) {
    if (!tile.canvas) return;
    const on = await sample(tile.e.page, W, H, scale(tile.canvas));
    const films = (await Promise.all([film(tile.e.fx(), on, true), film(tile.e.fx(), on, false)])) as [Film, Film];
    rest();
    act = { tile, films, dark: true, t: 0, dir: 1, rest: 0, turns: 0 };
    live = tile.e.id;
    night = false;
  }
  function flip(tile: Tile) {
    hand = tile;
    if (act?.tile !== tile) return;
    if (act.rest > 0) act.rest = 0;
    else act.dir = act.dir === 1 ? -1 : 1;
  }

  function step(dt: number) {
    if (busy || playing()) return;
    const doing = (p: Promise<void>, tile: Tile) => {
      busy = true;
      p.catch((e) => {
        tile.failed = true;
        console.warn("[afterdark]", tile.e.id, e);
      }).finally(() => (busy = false));
    };
    const blank = tiles.find((t) => t.seen && !t.poster && !t.failed);
    if (blank) return doing(poster(blank), blank);
    if (hand && !hand.failed && act?.tile !== hand) return doing(wake(hand), hand);
    if (act && !act.tile.seen) rest();
    if (!act) {
      if (calm() || (pause -= dt) > 0) return;
      for (let i = 1; i <= tiles.length; i++) {
        const t = tiles[(turn + i) % tiles.length];
        if (t?.seen && t.poster && !t.failed) {
          turn = (turn + i) % tiles.length;
          return doing(wake(t), t);
        }
      }
      return;
    }
    if (act.rest > 0) {
      act.rest -= dt;
      if (act.rest > 0) return;
      if (act.turns > 1 && hand !== act.tile) {
        pause = 0.5;
        return rest();
      }
      act.dark = !act.dark;
      act.t = 0;
    }
    act.t = Math.min(1, Math.max(0, act.t + (dt * act.dir) / act.tile.e.fx.seconds));
    show(act.tile, act.films[act.dark ? 0 : 1], act.t);
    night = act.t > 0.5 ? act.dark : !act.dark;
    if (act.t === 1 || act.t === 0) {
      // turned round and played back to where it began counts as that side
      if (act.t === 0) act.dark = !act.dark;
      act.dir = 1;
      act.t = 0;
      act.rest = 0.9;
      act.turns++;
    }
  }

  onMount(() => {
    const eye = new IntersectionObserver((all) => all.forEach((x) => {
      const t = tiles.find((t) => t.canvas === x.target);
      if (t) t.seen = x.isIntersecting;
    }), { rootMargin: "80px" });
    tiles.forEach((t) => t.canvas && eye.observe(t.canvas));
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      if (gone) return;
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      try {
        step(dt);
      } catch (e) {
        if (act) act.tile.failed = true;
        console.warn("[afterdark]", e);
        rest();
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      gone = true;
      cancelAnimationFrame(id);
      eye.disconnect();
      rest();
    };
  });

  function whole(e: Entry, el: EventTarget | null) {
    lights.load(e.id);
    lights.play(undefined, el instanceof Element ? el : undefined);
  }
</script>

<ul class="wall">
  {#each tiles as tile, i (tile.e.id)}
    <li
      onpointerenter={(e) => e.pointerType === "mouse" && (hand = tile)}
      onpointerleave={(e) => e.pointerType === "mouse" && hand === tile && (hand = null)}
    >
      <button class="screen" onclick={() => flip(tile)} aria-label="Play {tile.e.name}">
        <canvas {@attach (el) => void (tile.canvas = el)} width="640" height="400"></canvas>
      </button>
      <div class="about">
        <h3>{tile.e.name}</h3>
        <span class="side" class:on={live === tile.e.id}><i class:night></i></span>
        <p>{tile.e.line}</p>
      </div>
      <div class="do">
        <button onclick={(e) => whole(tile.e, e.currentTarget)}>Play it on this page</button>
        <a href="/studio/{tile.e.id}">Customize</a>
      </div>
    </li>
  {/each}
</ul>

<style>
  .wall {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 52px 20px;
  }
  .screen {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    border-radius: 16px;
    overflow: hidden;
    background: var(--sunk);
    transition: scale 0.35s var(--ease);
  }
  .screen:active {
    scale: 0.985;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .about {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    padding-top: 15px;
  }
  h3 {
    font-size: 19px;
    line-height: 1.25;
    font-weight: 600;
    letter-spacing: -0.028em;
  }
  p {
    grid-column: 1 / -1;
    color: var(--muted);
    margin-top: 4px;
    max-width: 40ch;
    text-wrap: pretty;
  }
  /* which side the tile is showing while it plays */
  .side {
    width: 30px;
    height: 18px;
    border-radius: 9px;
    background: var(--sunk);
    padding: 3px;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .side.on {
    opacity: 1;
  }
  .side i {
    display: block;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--lit);
    transition: translate 0.3s var(--ease), background-color 0.3s;
  }
  .side i.night {
    translate: 12px;
    background: var(--ink);
  }
  .do {
    display: flex;
    gap: 20px;
    margin-top: 10px;
    font-weight: 550;
  }
  .do > * {
    padding: 6px 0;
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 5px;
    transition: text-decoration-color 0.15s;
  }
  .do > :hover {
    text-decoration-color: var(--lit);
  }
  @media (max-width: 1020px) {
    .wall {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .wall {
      grid-template-columns: minmax(0, 1fr);
      gap: 40px;
    }
    .do > * {
      padding: 11px 0;
    }
  }
</style>
