<script lang="ts">
  // one effect, living in its own little world. the hand opens the other half of its day; a click sets it on this page
  import { onMount } from "svelte";
  import { keep } from "$lib/alive";
  import { code } from "$lib/code";
  import { sets, type Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import { stage } from "$lib/stage.svelte";

  let { e, soon }: { e: Entry; soon: boolean } = $props();
  let box: HTMLButtonElement;
  let canvas: HTMLCanvasElement;
  let live = $state(false);
  let cell: ReturnType<typeof keep> | undefined;
  const mine = $derived(stage.panel && stage.id === e.id);
  const set = $derived(sets.find((s) => s.id === e.set)!.name);

  onMount(() => {
    cell = keep(e.id, box, canvas, (on) => (live = on));
    return cell.free;
  });
  function move(ev: PointerEvent) {
    const b = box.getBoundingClientRect();
    cell?.at(((ev.clientX - b.x) / b.width) * 2 - 1, ((ev.clientY - b.y) / b.height) * 2 - 1);
  }
  function enter(ev: PointerEvent) {
    stage.near(e);
    move(ev);
    if (ev.pointerType !== "touch") cell?.hot(true);
  }
</script>

<article>
  <button class="pic" class:mine bind:this={box} aria-label="Play {e.name} on this page" onpointerenter={enter} onpointermove={move} onpointerleave={() => cell?.hot(false)} onclick={(ev) => stage.show(e.id, ev)}>
    <img class="day" src="/stills/{e.id}.webp" alt="" width="1040" height="585" loading={soon ? "eager" : "lazy"} />
    <img class="night" src="/stills/{e.id}-night.webp" alt="" width="1040" height="585" loading="lazy" />
    <canvas data-themequake class:live bind:this={canvas} aria-hidden="true"></canvas>
  </button>
  <div class="row">
    <div>
      <h3 class="serif">{e.name}</h3>
      <p>{e.line}</p>
    </div>
    <div class="do">
      <span class="chip">{set}</span>
      <Button size="s" icon="tune" on={mine || undefined} onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}">Customize</Button>
      <Copy text={code(e, mine ? stage.opts : e.fx.defaults, null, "html")} label="Code" kind="soft" size="s" name="Get the code for {e.name}" />
    </div>
  </div>
</article>

<style>
  .pic {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 8px;
    overflow: hidden;
    transition: scale 0.4s var(--spring), box-shadow 0.2s;
  }
  .pic:active {
    scale: 0.985;
  }
  .mine {
    box-shadow: 0 0 0 3px var(--ground), 0 0 0 5px var(--ring);
  }
  img,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  canvas {
    visibility: hidden;
  }
  .live {
    visibility: visible;
  }
  .night,
  :global(.dark) .day {
    display: none;
  }
  :global(.dark) .night {
    display: block;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px 20px;
    padding-top: 12px;
  }
  .row > div:first-child {
    flex: 1 1 250px;
  }
  h3 {
    font-size: 29px;
    line-height: 1.1;
  }
  p {
    margin-top: 6px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .do {
    display: flex;
    gap: 4px;
  }
  .chip {
    display: flex;
    align-items: center;
    height: 32px;
    padding: 0 11px;
    color: var(--muted);
  }
</style>
