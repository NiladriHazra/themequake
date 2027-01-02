<script lang="ts">
  // one direction at a time, as a strip of film. press play, or take the strip in your hand
  import Icon from "$lib/kit/Icon.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed, bare, onbare }: { ed: Editor; bare: boolean; onbare: () => void } = $props();
  let row: HTMLDivElement;
  let wide = $state(0);
  let held = $state(false);
  let over = $state<number | null>(null);
  let was = false;
  // the hand keeps the direction it took hold of
  const half = $derived(ed.x >= 1 ? 1 : 0);
  const t = $derived(ed.x - half);
  const TALL = 56;
  const count = $derived(Math.max(4, Math.round(wide / 88)));
  const marks = $derived(ed.e.fx.moments ?? []);
  const parts = $derived(marks.map(([at, word], i) => ({ word, at: i ? at : 0, go: at + 0.012, to: marks[i + 1]?.[0] ?? 1 })));
  const name = $derived(parts.findLast((p) => t >= p.at - 0.004)?.word);
  const ways = [{ id: "0", name: "Light to dark" }, { id: "1", name: "Dark to light" }] as const;
  const paces = [{ id: "1", name: "1×" }, { id: "0.5", name: "½×" }, { id: "0.2", name: "⅕×" }] as const;
  const under = (ev: PointerEvent) => Math.min(0.9999, Math.max(0, (ev.clientX - row.getBoundingClientRect().x) / wide));
  function down(ev: PointerEvent) {
    if (ev.button) return;
    row.setPointerCapture(ev.pointerId);
    was = ed.playing;
    held = true;
    ed.to(half + under(ev));
  }
  function up() {
    if (!held) return;
    held = false;
    // it was running when you took it, so it runs on when you let go
    if (was) ed.play();
  }
  function go(side: number) {
    ed.to(side);
    ed.play();
  }
  const draw = (side: 0 | 1) => (c: HTMLCanvasElement) => {
    void ed.fresh;
    void ed.ready;
    if (!ed.shown || ed.broken || !wide) return;
    const k = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(wide * k), TALL * k];
    if (c.width !== w || c.height !== h) (c.width = w), (c.height = h);
    ed.strip(side, c, count);
  };
  const tell = (v: number) => v.toFixed(2);
</script>

<div class="time">
  <div class="top">
    <div class="run">
      <button class="play" class:on={ed.playing} onclick={ed.toggle} disabled={ed.broken} aria-label={ed.playing ? "Pause" : "Play"} data-tip="{ed.playing ? 'Pause' : 'Play'}  (space)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.2 L13.2 8.3 L13.2 15.7 L8 18.8 Z" /><path class="b" d="M13 8.2 L19.4 12 L19.4 12 L13 15.800 Z" /></svg>
      </button>
      <p><b>{tell(t * ed.seconds)}</b><span>{" / "}{tell(ed.seconds)}</span> s</p>
    </div>
    <Seg calm label="Direction" items={[...ways]} value={half ? "1" : "0"} onset={(v) => go(+v)}>
      {#snippet face(i)}<span class="way" title={i.name}><b>{i.name}</b><i><Icon name={i.id === "1" ? "moon" : "sun"} size={15} /><Icon name="next" size={10} /><Icon name={i.id === "1" ? "sun" : "moon"} size={15} /></i></span>{/snippet}
    </Seg>
    <div class="do">
      <div class="paces" title="Slow motion, only for looking"><Seg calm label="Playing speed" items={[...paces]} value={String(ed.slow) as "1"} onset={(v) => (ed.slow = +v)} /></div>
      <button class="pace" class:on={ed.slow !== 1} aria-label="Playing speed {ed.slow}. Change it" onclick={() => (ed.slow = { 1: 0.5, 0.5: 0.2 }[ed.slow] ?? 1)}>{paces.find((p) => +p.id === ed.slow)?.name}</button>
      <button class:on={ed.loop} aria-pressed={ed.loop} aria-label="Loop" class="loop" data-tip={ed.loop ? "It starts over by itself  (L)" : "It plays once  (L)"} onclick={() => (ed.loop = !ed.loop)}><Icon name={ed.loop ? "loop" : "once"} size={18} /></button>
      <button class:on={bare} class="big" aria-pressed={bare} aria-label="Only the picture" data-tip={bare ? "Show the panels  (F)" : "Only the picture  (F)"} onclick={onbare}><Icon name="grow" size={18} /></button>
    </div>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="strip"
    class:held
    bind:this={row}
    bind:clientWidth={wide}
    style:height="{TALL}px"
    role="slider"
    tabindex="0"
    aria-label="Moment of the effect"
    aria-valuemin={0}
    aria-valuemax={1}
    aria-valuenow={+t.toFixed(2)}
    aria-valuetext="{tell(t * ed.seconds)} seconds, {half ? 'dark to light' : 'light to dark'}{name ? `, ${name}` : ''}"
    onpointerdown={down}
    onpointermove={(ev) => (held ? ed.to(half + under(ev)) : ev.pointerType === "mouse" && (over = under(ev)))}
    onpointerleave={() => (over = null)}
    onpointerup={up}
    onpointercancel={up}
  >
    {#if wide}
      {#each [0, 1] as const as side (side)}<canvas class:now={side === half} {@attach draw(side)}></canvas>{/each}
      {#if over !== null && !held}<i class="ghost" style:translate="{over * wide}px"></i>{/if}
      <i class="head" style:translate="{t * wide}px"></i>
    {/if}
  </div>
  {#if parts.length}
    <div class="parts" style:grid-template-columns={parts.map((p) => `${p.to - p.at}fr`).join(" ")}>
      {#each parts as p (p.word)}<button class:now={p.word === name} title="Go to {p.word}" onclick={() => ed.to(half + p.go, true)}>{p.word}</button>{/each}
    </div>
  {/if}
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
    margin-bottom: 10px;
    white-space: nowrap;
  }
  .way b {
    font-weight: 500;
  }
  .way i {
    display: none;
    align-items: center;
    gap: 2px;
  }
  .pace {
    display: none !important;
    font: 500 14px var(--sans);
  }
  .paces {
    margin-right: 4px;
    font: 500 13.5px var(--sans);
  }
  .paces :global(label) {
    min-width: 38px;
    padding: 0 6px;
  }
  .run {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .play {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--card, var(--ground));
    transition: scale 0.4s var(--spring);
  }
  .play:hover {
    scale: 1.06;
  }
  .play:active {
    scale: 0.92;
  }
  .play:disabled {
    opacity: 0.4;
  }
  .play svg {
    position: absolute;
    inset: 11px;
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
    font: 400 12.5px var(--mono);
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }
  p b {
    font-weight: 500;
    color: var(--ink);
  }
  .do {
    display: flex;
    justify-self: end;
    gap: 2px;
  }
  .do button {
    display: grid;
    place-items: center;
    min-width: 34px;
    height: 32px;
    padding: 0 8px;
    border-radius: 8px;
    color: var(--muted);
    transition: color 0.15s, background-color 0.15s;
  }
  .do button:hover {
    color: var(--ink);
  }
  .do .on {
    background: var(--soft);
    color: var(--ink);
  }
  /* it is on: as raised as the chosen speed beside it */
  .do .loop.on {
    background: var(--raised);
    box-shadow: 0 0 0 1px var(--line), 0 1px 3px #0000001f;
  }
  .strip {
    position: relative;
    cursor: grab;
    touch-action: none;
    user-select: none;
    border-radius: 9px;
    outline: none;
  }
  .held {
    cursor: grabbing;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: 9px;
    background: var(--soft);
    opacity: 0;
    transition: opacity 0.2s;
  }
  canvas.now {
    opacity: 1;
  }
  .strip:focus-visible canvas.now {
    outline: 1.5px solid var(--muted);
    outline-offset: 2px;
  }
  .head,
  .ghost {
    position: absolute;
    left: -1px;
    top: -3px;
    bottom: -3px;
    width: 2px;
    border-radius: 1px;
    background: #fff;
    box-shadow: 0 0 0 1px #0000004d, 0 0 6px #0005;
    pointer-events: none;
  }
  .ghost {
    top: 0;
    bottom: 0;
    opacity: 0.7;
    box-shadow: none;
  }
  .head::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 10px;
    height: 24px;
    border-radius: 5px;
    background: #fff;
    box-shadow: 0 0 0 1px #00000038, 0 2px 6px #0000004d;
    translate: -50% -50%;
    transition: scale 0.35s var(--spring);
  }
  .strip:hover .head::before,
  .held .head::before {
    scale: 1.15;
  }
  .parts {
    display: grid;
    gap: 3px;
    margin-top: 8px;
  }
  .parts button {
    position: relative;
    min-width: 0;
    height: 24px;
    padding: 4px 2px 0;
    overflow: hidden;
    color: var(--muted);
    font-size: 12.5px;
    text-align: left;
    transition: color 0.15s;
  }
  .parts button::before {
    content: "";
    position: absolute;
    inset: 0 0 auto;
    height: 3px;
    border-radius: 2px;
    background: var(--press);
    transition: background-color 0.15s;
  }
  .parts button:hover,
  .parts .now {
    color: var(--ink);
  }
  .parts .now::before {
    background: var(--ink);
  }
  /* where it is narrow, the two directions are drawn instead of written */
  @container (max-width: 590px) {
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
    .top {
      grid-template-columns: auto 1fr auto;
    }
    .top > :global(.seg) {
      justify-self: center;
    }
    .top > :global(.seg label) {
      padding: 0 8px;
    }
    .run {
      gap: 9px;
    }
    .paces,
    p span,
    .do .big {
      display: none;
    }
    .pace {
      display: grid !important;
      background: var(--soft);
    }
  }
  @media (pointer: coarse) {
    .do button {
      min-width: 44px;
      height: 44px;
    }
    .play {
      width: 44px;
      height: 44px;
    }
    .play svg {
      inset: 12px;
    }
    .parts {
      margin: 0 0 -8px;
    }
    .parts button {
      height: 44px;
      padding: 14px 2px 0;
      line-height: 16px;
      vertical-align: top;
    }
    .parts button::before {
      top: 8px;
    }
  }
</style>
