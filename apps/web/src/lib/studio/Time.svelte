<script lang="ts">
  // the whole round trip as a strip of film: into the dark on the left, back into the light on the right.
  // press the big button, or take the strip in your hand
  import Icon from "$lib/kit/Icon.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed }: { ed: Editor } = $props();
  let row: HTMLDivElement;
  let wide = $state(0);
  let held = $state(false);
  let over = $state<number | null>(null);
  let was = false;
  const GAP = 8;
  const half = $derived(ed.x >= 1 ? 1 : 0);
  const t = $derived(ed.x - half);
  const one = $derived((wide - GAP) / 2);
  const place = (x: number) => (x >= 1 ? one + GAP + (x - 1) * one : x * one);
  const TALL = 54;
  const count = $derived(Math.max(3, Math.round(one / 62)));
  const marks = $derived(ed.e.fx.moments ?? []);
  const name = $derived(marks.findLast(([at]) => t >= at - 0.004)?.[1]);
  const under = (ev: PointerEvent) => {
    const x = ev.clientX - row.getBoundingClientRect().x;
    return x > one + GAP / 2 ? 1 + Math.min(0.9999, Math.max(0, (x - one - GAP) / one)) : Math.min(0.9999, Math.max(0, x / one));
  };
  function down(ev: PointerEvent) {
    if (ev.button) return;
    row.setPointerCapture(ev.pointerId);
    was = ed.playing;
    held = true;
    ed.to(under(ev));
  }
  function up() {
    if (!held) return;
    held = false;
    // it was running when you took it, so it runs on when you let go
    if (was) ed.play();
  }
  const draw = (side: 0 | 1) => (c: HTMLCanvasElement) => {
    void ed.fresh;
    if (!ed.ready || !wide) return;
    const k = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(one * k), TALL * k];
    if (c.width !== w || c.height !== h) (c.width = w), (c.height = h);
    ed.strip(side, c, count);
  };
  const tell = (v: number) => v.toFixed(2);
  const ring = 2 * Math.PI * 30;
</script>

<div class="time">
  <button class="play" class:on={ed.playing} onclick={ed.toggle} disabled={ed.broken} aria-label={ed.playing ? "Pause" : "Play"} title="{ed.playing ? 'Pause' : 'Play'}  (space)">
    <svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" /><circle class="done" cx="32" cy="32" r="30" stroke-dasharray={ring} stroke-dashoffset={ring * (1 - t)} /></svg>
    <svg class="face" viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.2 L13.2 8.3 L13.2 15.7 L8 18.8 Z" /><path class="b" d="M13 8.2 L19.4 12 L19.4 12 L13 15.800 Z" /></svg>
  </button>
  <div class="film">
    <div class="top">
      <p><b>{tell(t * ed.seconds)}</b> / {tell(ed.seconds)} s{#if name && t > 0.01}<span>{name}</span>{/if}</p>
      <div class="do">
        <div class="slow" role="radiogroup" aria-label="Playing speed, only here">
          {#each [[1, "1×", "As fast as it is"], [0.5, "½×", "Half as fast, only for looking"], [0.2, "⅕×", "Five times as slow, only for looking"]] as const as [v, s, says] (v)}<button role="radio" aria-checked={ed.slow === v} title={says} onclick={() => (ed.slow = v)}>{s}</button>{/each}
        </div>
        <button class="loop" aria-pressed={ed.loop} title="Play it over and over  (L)" onclick={() => (ed.loop = !ed.loop)}><Icon name="loop" size={16} />Loop</button>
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
      aria-valuemax={2}
      aria-valuenow={+ed.x.toFixed(2)}
      aria-valuetext="{tell(t * ed.seconds)} seconds, {half ? 'dark to light' : 'light to dark'}{name ? `, ${name}` : ''}"
      onpointerdown={down}
      onpointermove={(ev) => (held ? ed.to(under(ev)) : ev.pointerType === "mouse" && (over = under(ev)))}
      onpointerleave={() => (over = null)}
      onpointerup={up}
      onpointercancel={up}
    >
      {#if wide}
        {#each [0, 1] as const as side (side)}<canvas style:width="{one}px" style:left="{side * (one + GAP)}px" {@attach draw(side)}></canvas>{/each}
        {#if over !== null && !held}<i class="ghost" style:translate="{place(over)}px"></i>{/if}
        <i class="head" style:translate="{place(ed.x)}px"></i>
      {/if}
    </div>
    <div class="under">
      {#if wide}
        {#each [0, 1] as const as side (side)}
          {#each marks as [at, word] (word)}
            {#if one > 230}<button style:left="{place(side + at)}px" class:now={side === half && word === name && t > 0.01} onclick={() => ed.to(side + at + 0.012, true)}>{word}</button>{/if}
          {:else}<span style:left="{place(side)}px">{side ? "Dark to light" : "Light to dark"}</span>{/each}
        {/each}
      {/if}
    </div>
  </div>
</div>

<style>
  .time {
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr);
    align-items: center;
    gap: 22px;
  }
  .play {
    position: relative;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    color: var(--act-on);
    transition: scale 0.4s var(--spring);
  }
  .play::before {
    content: "";
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    background: var(--act);
    box-shadow: inset 0 1px #ffffffb0, inset 0 -6px 12px #7fa80026, 0 1px 2px #2b2c2426, 0 8px 18px -6px #2b2c244d;
    transition: inset 0.4s var(--spring);
  }
  .play:active {
    scale: 0.93;
  }
  .play:disabled {
    opacity: 0.4;
  }
  .ring {
    position: absolute;
    inset: 0;
    rotate: -90deg;
    fill: none;
    stroke: var(--line);
    stroke-width: 2.5;
  }
  .done {
    stroke: var(--ink);
    stroke-linecap: round;
  }
  .face {
    position: absolute;
    inset: 19px;
    fill: currentColor;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  /* two halves of a triangle that stand up into two bars */
  .face path {
    transition: d 0.28s var(--ease);
  }
  .on .a {
    d: path("M6.8 5.5 L9.6 5.5 L9.6 18.5 L6.8 18.5 Z");
  }
  .on .b {
    d: path("M14.4 5.5 L17.2 5.5 L17.2 18.5 L14.4 18.5 Z");
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 28px;
    margin-bottom: 8px;
    white-space: nowrap;
  }
  p {
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  p b {
    color: var(--ink);
    font-weight: 500;
  }
  p span {
    margin-left: 14px;
    color: var(--ink);
  }
  .do {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .do button {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 9px;
    border-radius: 6px;
    color: var(--muted);
    transition: color 0.15s, background-color 0.15s;
  }
  .do button:hover {
    color: var(--ink);
  }
  .do [aria-checked="true"],
  .do [aria-pressed="true"] {
    background: var(--soft);
    color: var(--ink);
  }
  .slow {
    display: flex;
  }
  .strip {
    position: relative;
    cursor: grab;
    touch-action: none;
    user-select: none;
    border-radius: 9px;
  }
  .held {
    cursor: grabbing;
  }
  canvas {
    position: absolute;
    top: 0;
    height: 100%;
    border-radius: 9px;
    background: var(--soft);
  }
  .head,
  .ghost {
    position: absolute;
    left: -1.5px;
    top: -5px;
    bottom: -5px;
    width: 3px;
    border-radius: 2px;
    background: var(--ink);
    box-shadow: 0 0 0 1.5px var(--ground);
    pointer-events: none;
  }
  .ghost {
    top: 0;
    bottom: 0;
    background: #fff;
    opacity: 0.7;
    box-shadow: none;
  }
  .head::before {
    content: "";
    position: absolute;
    top: -7px;
    left: 50%;
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: var(--ink);
    box-shadow: 0 0 0 1.5px var(--ground);
    translate: -50% 0;
    transition: scale 0.35s var(--spring);
  }
  .strip:hover .head::before,
  .held .head::before {
    scale: 1.25;
  }
  .under {
    position: relative;
    height: 18px;
    margin-top: 9px;
    color: var(--muted);
    font-size: 11.5px;
    line-height: 18px;
  }
  .under > * {
    position: absolute;
    white-space: nowrap;
    color: var(--muted);
    transition: color 0.15s;
  }
  .under button:hover,
  .under .now {
    color: var(--ink);
  }
  @media (max-width: 900px) {
    .time {
      grid-template-columns: 56px minmax(0, 1fr);
      gap: 14px;
    }
    .play {
      width: 56px;
      height: 56px;
    }
    .face {
      inset: 16px;
    }
    .under {
      display: none;
    }
  }
  @media (max-width: 480px) {
    .loop {
      font-size: 0;
      gap: 0 !important;
    }
    p span {
      display: none;
    }
  }
</style>
