<script lang="ts">
  // one direction at a time, as a strip of film cut into its chapters. press play, or take the strip in your hand
  import Icon from "$lib/kit/Icon.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed, bare, onbare }: { ed: Editor; bare: boolean; onbare: () => void } = $props();
  let row: HTMLDivElement;
  let wide = $state(0);
  let held = $state(false);
  let over = $state<number | null>(null);
  let was = false;
  // while it rests at the end, it is still the end of this direction and not the start of the other
  const half = $derived(ed.ended ? (ed.x >= 1 ? 0 : 1) : ed.x >= 1 ? 1 : 0);
  const t = $derived(ed.ended ? 1 : ed.x - half);
  const tall = $derived(wide > 1100 ? 84 : wide > 500 ? 64 : 52);
  const marks = $derived(ed.e.fx.moments?.length ? ed.e.fx.moments : ([[0, ""]] as [number, string][]));
  const parts = $derived(marks.map(([at, word], i) => ({ word, at: i ? at : 0, go: at + 0.012, to: marks[i + 1]?.[0] ?? 1 })));
  // whole pictures in every chapter, and never more than you can tell apart
  const cell = $derived(Math.max(tall * 1.75, wide / 10));
  const cuts = $derived(parts.map((p) => ({ from: p.at, to: p.to, count: Math.max(1, Math.round(((p.to - p.at) * wide) / cell)) })));
  const name = $derived(parts.findLast((p) => t >= p.at - 0.004)?.word);
  const ways = [{ id: "0", name: "Light to dark" }, { id: "1", name: "Dark to light" }] as const;
  const paces = [{ id: "1", name: "1×" }, { id: "0.5", name: "½×" }, { id: "0.2", name: "⅕×" }] as const;
  const tell = (v: number) => v.toFixed(2);

  // measured once when the hand takes hold: asking the page on every move would make it lay itself out again
  let left = 0;
  let side = 0;
  const measure = () => (left = row.getBoundingClientRect().x);
  const under = (ev: PointerEvent) => Math.min(0.9999, Math.max(0, (ev.clientX - left) / wide));
  function down(ev: PointerEvent) {
    if (ev.button) return;
    row.setPointerCapture(ev.pointerId);
    measure();
    was = ed.playing;
    side = half;
    held = ed.scrubbing = true;
    over = null;
    ed.to(side + under(ev));
  }
  function move(ev: PointerEvent) {
    if (held) ed.to(side + under(ev));
    else if (ev.pointerType === "mouse") over = under(ev);
  }
  function up() {
    if (!held) return;
    held = ed.scrubbing = false;
    // it was running when you took it, so it runs on when you let go
    if (was) ed.play();
  }
  function go(to: number) {
    ed.to(to);
    ed.play();
  }
  function restart() {
    const on = ed.playing;
    ed.to(half);
    if (on) ed.play();
  }
  const draw = (way: 0 | 1) => (c: HTMLCanvasElement) => {
    void ed.fresh;
    void ed.ready;
    if (!ed.shown || ed.broken || !wide) return;
    const k = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(wide * k), tall * k];
    if (c.width !== w || c.height !== h) (c.width = w), (c.height = h);
    ed.strip(way, c, cuts, 3 * k, 7 * k);
  };
</script>

<div class="time">
  <div class="top">
    <div class="ways">
      <Seg calm label="Direction" items={[...ways]} value={half ? "1" : "0"} onset={(v) => go(+v)}>
        {#snippet face(i)}<span class="way" title={i.name}><b>{i.name}</b><i><Icon name={i.id === "1" ? "moon" : "sun"} size={15} /><Icon name="next" size={10} /><Icon name={i.id === "1" ? "sun" : "moon"} size={15} /></i></span>{/snippet}
      </Seg>
    </div>

    <div class="run">
      <p class="now">{tell(t * ed.seconds)}</p>
      <div class="deck">
        <button class="key first" aria-label="Back to the start" data-tip="Back to the start" disabled={ed.broken} onclick={restart}><Icon name="start" size={18} /></button>
        <button class="play" class:on={ed.playing} onclick={ed.toggle} disabled={ed.broken} aria-label={ed.playing ? "Pause" : "Play"} data-tip="{ed.playing ? 'Pause' : 'Play'}  (space)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.2 L13.2 8.3 L13.2 15.7 L8 18.8 Z" /><path class="b" d="M13 8.2 L19.4 12 L19.4 12 L13 15.800 Z" /></svg>
        </button>
        <button class="key loop" class:lit={ed.loop} aria-pressed={ed.loop} aria-label="Loop" data-tip={ed.loop ? "It starts over by itself  (L)" : "It plays once  (L)"} onclick={() => (ed.loop = !ed.loop)}><Icon name={ed.loop ? "loop" : "once"} size={18} /></button>
      </div>
      <p class="all">{tell(ed.seconds)} s</p>
    </div>

    <div class="do">
      <div class="paces" title="Slow motion, only for looking"><Seg calm label="Playing speed" items={[...paces]} value={String(ed.slow) as "1"} onset={(v) => (ed.slow = +v)} /></div>
      <button class="pace" aria-label="Playing speed {ed.slow}. Change it" onclick={() => (ed.slow = { 1: 0.5, 0.5: 0.2 }[ed.slow] ?? 1)}>{paces.find((p) => +p.id === ed.slow)?.name}</button>
      <button class="big" aria-pressed={bare} aria-label="Only the picture" data-tip={bare ? "Show the panels  (F)" : "Only the picture  (F)"} onclick={onbare}><Icon name={bare ? "shrink" : "grow"} size={18} /></button>
    </div>
  </div>

  {#if parts[0]!.word}
    <div class="parts" class:hush={held || over !== null}>
      {#each parts as p (p.word)}<button class:now={p.word === name} style:left="{p.at * 100}%" style:width="{(p.to - p.at) * 100}%" title="Go to {p.word}" onclick={() => ed.to(half + p.go, true)}><span><b>{p.word}</b><small>{tell(p.at * ed.seconds)}</small></span></button>{/each}
    </div>
  {/if}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="strip"
    class:held
    bind:this={row}
    bind:clientWidth={wide}
    style:height="{tall}px"
    role="slider"
    tabindex="0"
    aria-label="Moment of the effect"
    aria-valuemin={0}
    aria-valuemax={1}
    aria-valuenow={+t.toFixed(2)}
    aria-valuetext="{tell(t * ed.seconds)} seconds, {half ? 'dark to light' : 'light to dark'}{name ? `, ${name}` : ''}"
    onpointerdown={down}
    onpointerenter={measure}
    onpointermove={move}
    onpointerleave={() => (over = null)}
    onpointerup={up}
    onpointercancel={up}
  >
    {#if wide}
      {#each [0, 1] as const as way (way)}<canvas class:now={way === half} {@attach draw(way)}></canvas>{/each}
      {#each parts as p (p.word)}<i class="clip" class:now={p.word === name} style:left="{p.at * 100}%" style:width="{(p.to - p.at) * 100}%"></i>{/each}
      <div class="ghost" class:seen={over !== null && !held} style:transform="translate3d({(over ?? t) * wide}px, 0, 0)"><b style:translate="{-100 * (over ?? t)}%">{tell((over ?? t) * ed.seconds)} s</b></div>
      <div class="head" style:transform="translate3d({t * wide}px, 0, 0)"><b style:translate="{-100 * t}%">{tell(t * ed.seconds)} s</b></div>
    {/if}
  </div>
</div>

<style>
  .time {
    container-type: inline-size;
  }
  .top {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    white-space: nowrap;
  }
  .time :global(.calm) {
    border-radius: 10px;
  }
  .time :global(.calm :is(label, .tab)) {
    border-radius: 8px;
  }
  .time :global(.calm label) {
    height: 30px;
    font-weight: 500;
  }
  .way b {
    font-weight: 500;
  }
  .way i {
    display: none;
    align-items: center;
    gap: 2px;
  }
  /* what moves it, in one piece */
  .run {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .deck {
    display: flex;
    gap: 2px;
    padding: 4px;
    border-radius: 23px;
    background: var(--soft);
  }
  button {
    transition: color 0.14s, background-color 0.14s, box-shadow 0.14s, scale 0.35s var(--spring);
  }
  button:active {
    scale: 0.93;
    transition-duration: 0.05s;
  }
  button:disabled {
    opacity: 0.4;
    pointer-events: none;
  }
  .key {
    position: relative;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    color: var(--muted);
  }
  .key:hover {
    color: var(--ink);
    background: color-mix(in oklab, var(--ink) 9%, transparent);
  }
  .key:active {
    background: color-mix(in oklab, var(--ink) 17%, transparent);
  }
  .lit {
    color: var(--ink);
  }
  /* the small light that says it is on */
  .loop::before {
    content: "";
    position: absolute;
    bottom: 4px;
    left: calc(50% - 2px);
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: currentColor;
    scale: 0;
    transition: scale 0.35s var(--spring);
  }
  .loop.lit::before {
    scale: 1;
  }
  .play {
    position: relative;
    width: 58px;
    height: 38px;
    border-radius: 19px;
    background: var(--ink);
    color: var(--card, var(--ground));
    box-shadow: inset 0 1px 0 #ffffff2e, 0 1px 2px #0003, 0 4px 10px -4px #0006;
  }
  .play:hover {
    background: color-mix(in oklab, var(--ink) 86%, var(--card));
    box-shadow: inset 0 1px 0 #ffffff2e, 0 1px 2px #0003, 0 7px 14px -5px #0008;
  }
  .play:active {
    background: color-mix(in oklab, var(--ink) 76%, var(--card));
    box-shadow: inset 0 2px 4px #0004;
  }
  .play svg {
    position: absolute;
    inset: 9px 19px;
    fill: currentColor;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  /* two halves of a triangle that stand up into two bars */
  .play path {
    transition: d 0.28s var(--ease);
  }
  .on .a {
    d: path("M6.8 5.5 L9.6 5.5 L9.6 18.5 L6.8 18.5 Z");
  }
  .on .b {
    d: path("M14.4 5.5 L17.2 5.5 L17.2 18.5 L14.4 18.5 Z");
  }
  p {
    min-width: 58px;
    font: 500 13.5px var(--mono);
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }
  .now {
    text-align: right;
    contain: layout paint;
  }
  .all {
    color: var(--muted);
  }
  .do {
    display: flex;
    justify-self: end;
    align-items: center;
    gap: 8px;
  }
  .paces {
    font: 500 13.5px var(--sans);
  }
  .paces :global(label) {
    min-width: 38px;
    padding: 0 6px;
  }
  .do button {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--soft);
    color: var(--muted);
  }
  .do button:hover {
    color: var(--ink);
    background: var(--press);
  }
  .do button:active {
    background: color-mix(in oklab, var(--ink) 20%, var(--soft));
  }
  .do [aria-pressed="true"] {
    color: var(--ink);
  }
  .do .pace {
    display: none;
    font: 500 14px var(--sans);
  }

  /* the chapters stand over the film they belong to */
  .parts {
    position: relative;
    height: 28px;
    transition: opacity 0.15s;
  }
  .parts button {
    position: absolute;
    top: 0;
    height: 24px;
    padding: 0 8px 0 2px;
    overflow: hidden;
    border-radius: 7px;
    container-type: inline-size;
    color: var(--muted);
    text-align: left;
  }
  .parts button:active {
    scale: 1;
  }
  .parts span {
    display: flex;
    align-items: baseline;
    gap: 7px;
    white-space: nowrap;
  }
  .parts b {
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 13.5px;
    font-weight: 500;
  }
  .parts small {
    font: 400 11.5px var(--mono);
    letter-spacing: -0.03em;
    opacity: 0.75;
  }
  .parts button:hover,
  .parts .now {
    color: var(--ink);
  }
  .parts .now b {
    font-weight: 600;
  }
  @container (max-width: 118px) {
    .parts small {
      display: none;
    }
  }
  .strip {
    position: relative;
    cursor: grab;
    touch-action: none;
    user-select: none;
    outline: none;
    contain: layout;
  }
  .held {
    cursor: grabbing;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.2s;
  }
  canvas.now {
    opacity: 1;
  }
  .clip {
    position: absolute;
    top: 0;
    bottom: 0;
    pointer-events: none;
  }
  .clip::before {
    content: "";
    position: absolute;
    inset: 0 1.5px;
    border-radius: 7px;
    box-shadow: inset 0 0 0 1px #8883;
    transition: box-shadow 0.2s;
  }
  .clip.now::before {
    box-shadow: inset 0 0 0 2px var(--ink);
  }
  .strip:focus-visible .clip.now::before {
    box-shadow: inset 0 0 0 2px var(--ink), 0 0 0 3px var(--ring);
  }
  .head,
  .ghost {
    position: absolute;
    left: 0;
    top: -5px;
    bottom: -5px;
    width: 0;
    pointer-events: none;
    will-change: transform;
  }
  .head::before,
  .ghost::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 -1.5px;
    width: 3px;
    border-radius: 2px;
    background: #fff;
    box-shadow: 0 0 0 1px #0006, 0 1px 6px #0007;
  }
  /* the grip, so the hand knows where to take it */
  .head::after {
    content: "";
    position: absolute;
    top: calc(50% - 14px);
    left: -6px;
    width: 12px;
    height: 28px;
    border-radius: 6px;
    background: linear-gradient(#0003, #0003) center / 1.5px 11px no-repeat, #fff;
    box-shadow: 0 0 0 1px #0005, 0 2px 7px #0006;
    transition: scale 0.35s var(--spring);
  }
  .strip:hover .head::after {
    scale: 1.1;
  }
  .held .head::after {
    scale: 1.1 0.94;
  }
  .ghost::before {
    top: 5px;
    bottom: 5px;
    left: -1px;
    width: 2px;
    box-shadow: 0 0 0 1px #0004;
    opacity: 0.8;
  }
  .head b,
  .ghost b {
    position: absolute;
    left: 0;
    bottom: calc(100% + 1px);
    padding: 3px 8px;
    border-radius: 7px;
    background: #22231f;
    color: #f6f4ec;
    box-shadow: 0 0 0 1px #ffffff1a, 0 3px 10px #0004;
    font: 500 12.5px/18px var(--mono);
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .head b,
  .ghost {
    opacity: 0;
    transition: opacity 0.12s;
  }
  .seen,
  .held .head b {
    opacity: 1;
  }
  /* where it is narrow, the two directions are drawn instead of written */
  @container (max-width: 680px) {
    .top {
      gap: 8px;
    }
    .way b {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .way i {
      display: flex;
    }
  }
  @container (max-width: 470px) {
    .ways :global(label) {
      padding: 0 7px;
    }
    .first,
    .all,
    .paces,
    .do .big {
      display: none;
    }
    p {
      min-width: 38px;
    }
    .run {
      gap: 6px;
    }
    .do .pace {
      display: grid;
      color: var(--ink);
    }
  }
  @media (pointer: coarse) {
    .time :global(.calm label) {
      height: 40px;
    }
    .do button,
    .key {
      width: 44px;
      height: 44px;
    }
    .play {
      width: 60px;
      height: 44px;
      border-radius: 22px;
    }
    .play svg {
      inset: 11px 19px;
    }
    .deck {
      padding: 2px;
      border-radius: 24px;
    }
    .top {
      margin-bottom: 4px;
    }
    .parts {
      height: 40px;
    }
    .parts button {
      height: 44px;
      padding-top: 10px;
      align-content: start;
    }
  }
</style>
