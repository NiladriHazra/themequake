<script lang="ts">
  // the whole round trip as two strips of film: into the dark on the left, back into the light on the right, each with its own clock.
  // press the big button, or take the strip in your hand
  import Icon from "$lib/kit/Icon.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed }: { ed: Editor } = $props();
  let row: HTMLDivElement;
  let wide = $state(0);
  let held = $state(false);
  let over = $state<number | null>(null);
  let was = false;
  const GAP = 16;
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
  // a word only where it does not run into the next one
  const fits = (i: number) => ((marks[i + 1]?.[0] ?? 1.06) - marks[i]![0]) * one > marks[i]![1].length * 7 + 10;
</script>

<div class="time">
  <button class="play" class:on={ed.playing} onclick={ed.toggle} disabled={ed.broken} aria-label={ed.playing ? "Pause" : "Play"} title="{ed.playing ? 'Pause' : 'Play'}  (space)">
    <svg class="face" viewBox="0 0 24 24" aria-hidden="true"><path class="a" d="M8 5.2 L13.2 8.3 L13.2 15.7 L8 18.8 Z" /><path class="b" d="M13 8.2 L19.4 12 L19.4 12 L13 15.800 Z" /></svg>
  </button>
  <div class="film">
    <div class="ways">
      {#each [0, 1] as const as side (side)}
        <div class:now={side === half}>
          <button onclick={() => (ed.to(side), ed.play())} title="Play {side ? 'dark to light' : 'light to dark'}"><Icon name={side ? "sun" : "moon"} size={15} />{side ? "Dark to light" : "Light to dark"}</button>
          <span>{#if side === half}<b>{tell(t * ed.seconds)}</b>{" / "}{/if}{tell(ed.seconds)} s</span>
        </div>
      {/each}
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
        {#each [0, 1] as const as side (side)}<canvas class:now={side === half} style:width="{one}px" style:left="{side * (one + GAP)}px" {@attach draw(side)}></canvas>{/each}
        {#if over !== null && !held}<i class="ghost" style:translate="{place(over)}px"></i>{/if}
        <i class="head" style:translate="{place(ed.x)}px"></i>
      {/if}
    </div>
    {#if marks.length}
      <div class="under">
        {#if wide}
          {#each [0, 1] as const as side (side)}
            {#each marks as [at, word], i (word)}
              <button class:now={side === half && word === name && t > 0.01} style:left="{place(side + at)}px" aria-label="Go to {word}, {side ? 'dark to light' : 'light to dark'}" onclick={() => ed.to(side + at + 0.012, true)}>{fits(i) ? word : ""}</button>
            {/each}
          {/each}
        {/if}
      </div>
    {/if}
  </div>
  <div class="do">
    <div class="slow" role="radiogroup" aria-label="Playing speed, only here">
      {#each [[1, "1×", "As fast as it is"], [0.5, "0.5×", "Half as fast, only for looking"], [0.2, "0.2×", "Five times as slow, only for looking"]] as const as [v, s, says] (v)}<button role="radio" aria-checked={ed.slow === v} title={says} onclick={() => (ed.slow = v)}>{s}</button>{/each}
    </div>
    <button class="loop" aria-pressed={ed.loop} title="Play it over and over  (L)" onclick={() => (ed.loop = !ed.loop)}><Icon name="loop" size={16} />Loop<i></i></button>
  </div>
</div>

<style>
  .time {
    display: grid;
    grid-template-columns: 60px minmax(0, 1fr) 124px;
    align-items: center;
    gap: 22px;
  }
  .play {
    position: relative;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    color: var(--act-on);
    background: var(--act);
    box-shadow: inset 0 1px #ffffffb0, inset 0 -6px 12px #7fa80026, 0 0 0 1px #2b2c2414, 0 1px 2px #2b2c2426, 0 8px 18px -6px #2b2c244d;
    transition: scale 0.4s var(--spring);
  }
  .play:hover {
    scale: 1.05;
  }
  .play:active {
    scale: 0.93;
  }
  .play:disabled {
    opacity: 0.4;
  }
  .face {
    position: absolute;
    inset: 17px;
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
  .ways {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 9px;
    white-space: nowrap;
  }
  .ways div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    color: var(--muted);
    transition: color 0.2s;
  }
  .ways .now {
    color: var(--ink);
  }
  .ways button {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 26px;
    margin-left: -7px;
    padding: 0 9px 0 7px;
    border-radius: 6px;
    transition: background-color 0.15s;
  }
  .ways button:hover {
    background: var(--soft);
  }
  .ways span {
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }
  .ways b {
    font-weight: 500;
    color: var(--ink);
  }
  .do {
    display: grid;
    gap: 6px;
  }
  .do button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    height: 30px;
    border-radius: 6px;
    color: var(--muted);
    transition: color 0.15s, background-color 0.15s;
  }
  .do button:hover {
    color: var(--ink);
  }
  .slow {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 2px;
    border-radius: 8px;
    background: var(--soft);
  }
  .slow button {
    height: 28px;
  }
  .do [aria-checked="true"] {
    background: var(--ground);
    box-shadow: 0 1px 2px #0000001f, 0 0 0 0.5px #0000001a;
    color: var(--ink);
  }
  .do .loop {
    justify-content: flex-start;
    padding: 0 4px 0 8px;
  }
  .loop i {
    position: relative;
    width: 30px;
    height: 18px;
    margin-left: auto;
    border-radius: 9px;
    background: var(--press);
    transition: background-color 0.2s;
  }
  .loop i::before {
    content: "";
    position: absolute;
    inset: 2px auto 2px 2px;
    width: 14px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px #0004;
    transition: translate 0.35s var(--spring);
  }
  .loop[aria-pressed="true"] {
    color: var(--ink);
  }
  .loop[aria-pressed="true"] i {
    background: var(--ink);
  }
  .loop[aria-pressed="true"] i::before {
    translate: 12px 0;
    background: var(--ground);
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
    top: 0;
    height: 100%;
    border-radius: 9px;
    background: var(--soft);
    opacity: 0.5;
    transition: opacity 0.25s;
  }
  canvas.now,
  .strip:hover canvas {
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
  .under {
    position: relative;
    height: 20px;
    margin-top: 7px;
    font-size: 11.5px;
    line-height: 20px;
  }
  .under button {
    position: absolute;
    height: 20px;
    padding-left: 7px;
    white-space: nowrap;
    color: var(--muted);
    transition: color 0.15s;
  }
  .under button::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    width: 1px;
    height: 13px;
    background: currentColor;
    opacity: 0.6;
  }
  .under button:hover,
  .under .now {
    color: var(--ink);
  }
  @media (max-width: 900px) {
    .time {
      grid-template-columns: 56px minmax(0, 1fr);
      gap: 10px 14px;
    }
    .play {
      width: 56px;
      height: 56px;
    }
    .face {
      inset: 15px;
    }
    .under {
      display: none;
    }
    .do {
      grid-column: 1 / -1;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    .do button {
      height: 34px;
    }
    .ways {
      margin-bottom: 7px;
    }
  }
  @media (max-width: 480px) {
    .ways span {
      display: none;
    }
  }
</style>
