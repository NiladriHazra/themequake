<script lang="ts">
  // an effect from start to end in one picture: day on the left, night on the right. drag along it and the whole page goes with you
  import { stage } from "$lib/stage.svelte";

  let { id, name, tall, live = false, onpick }: { id: string; name: string; tall: string; live?: boolean; onpick?: (e: PointerEvent) => void } = $props();
  let bar: HTMLDivElement;
  let at = $state<number | null>(null);
  let down: { x: number; y: number } | null = null;
  let dragging = false;

  const part = (e: PointerEvent) => {
    const b = bar.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - b.x) / b.width));
  };
  function press(e: PointerEvent) {
    if (e.button) return;
    down = { x: e.clientX, y: e.clientY };
    dragging = false;
    bar.setPointerCapture(e.pointerId);
    if (live) stage.to(part(e));
  }
  function move(e: PointerEvent) {
    at = e.pointerType === "mouse" ? part(e) : null;
    if (!down) return;
    if (!dragging && Math.abs(e.clientX - down.x) > 5) {
      dragging = true;
      if (!live) stage.load(id);
    }
    if (dragging) stage.to(part(e), live ? undefined : [down.x, down.y]);
  }
  function up(e: PointerEvent) {
    if (!down) return;
    if (!live) dragging ? stage.release() : e.type === "pointerup" && onpick?.(e);
    down = null;
    dragging = false;
  }
  function key(e: KeyboardEvent) {
    const by = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02 }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    if (!live) stage.load(id);
    stage.to(Math.min(1, Math.max(0, stage.x + by * (e.shiftKey ? 5 : 1))));
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="strip"
  class:live
  bind:this={bar}
  style:height={tall}
  style:background-image="url(/strips/{id}.webp)"
  role="slider"
  tabindex="0"
  aria-label="{name}, from day to night"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(stage.x * 100)}
  onpointerdown={press}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onpointerleave={() => (at = null)}
  onkeydown={key}
>
  {#if live}
    <i class="head" style:left="{stage.x * 100}%"></i>
  {:else if at !== null}
    <i class="head ghost" style:left="{at * 100}%" data-afterdark></i>
  {/if}
</div>

<style>
  .strip {
    position: relative;
    width: 100%;
    border-radius: 18px;
    background: var(--soft) center / cover;
    box-shadow: inset 0 0 0 1px #8080802e;
    cursor: ew-resize;
    touch-action: pan-y;
    user-select: none;
  }
  .live {
    border-radius: 11px;
    touch-action: none;
  }
  .head {
    position: absolute;
    top: -5px;
    bottom: -5px;
    width: 5px;
    margin-left: -2.5px;
    border-radius: 3px;
    background: var(--lamp);
    box-shadow: 0 0 0 2px #0b0e1a, 0 4px 12px #0006;
    pointer-events: none;
  }
  .ghost {
    top: -7px;
    bottom: -7px;
  }
</style>
