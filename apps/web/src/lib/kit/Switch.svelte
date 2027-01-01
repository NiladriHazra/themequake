<script lang="ts">
  // the theme switch: a stone ball in a groove, in the light by day and with the light behind it by night. press it and the effect
  // plays; or take the ball across yourself, and the page goes with it. it is in front of every effect and goes exactly as far as it does
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { AIR, draw, GO, H, W } from "$lib/ball";
  import { stage } from "$lib/stage.svelte";

  let el: HTMLButtonElement;
  let pic: HTMLCanvasElement;
  let drawn = $state(false);
  let over = $state(false);
  let down = $state(false);
  let carried = $state<number | null>(null);
  let from: { x: number; at: number } | null = null;
  let dragged = false;
  // it leans the way it is about to go
  const live = $derived(stage.running || stage.held);
  const to = $derived(carried ?? (live ? stage.x : Math.abs(stage.x - (over ? 0.07 : 0))));

  let g: CanvasRenderingContext2D | null = null;
  let at = 0, speed = 0, press = 0, last = 0, frame = 0;
  function tick(now: number) {
    const s = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (calm()) (at = to), (speed = 0), (press = +down);
    else {
      // a ball on a spring. at the end of the groove it knocks and comes back a little
      for (let i = 0; i < 4; i++) {
        speed += ((to - at) * 420 - speed * 30) * (s / 4);
        at += speed * (s / 4);
        if (at < 0) (at = 0), (speed *= -0.35);
        if (at > 1) (at = 1), (speed *= -0.35);
      }
      press += (+down - press) * Math.min(1, s * 24);
    }
    const still = Math.abs(to - at) < 0.0005 && Math.abs(speed) < 0.005 && Math.abs(+down - press) < 0.01;
    if (still) (at = to), (press = +down);
    draw(g!, Math.min(3, Math.max(2, devicePixelRatio)), at, press);
    drawn = true;
    frame = still ? 0 : requestAnimationFrame(tick);
  }
  $effect(() => {
    void [to, down];
    if (g && !frame) (last = performance.now()), (frame = requestAnimationFrame(tick));
  });
  onMount(() => {
    g = pic.getContext("2d");
    at = to;
    if (g) tick(performance.now());
    return () => cancelAnimationFrame(frame);
  });

  function take(ev: PointerEvent) {
    dragged = false;
    if (ev.button) return;
    down = true;
    if (!stage.running) from = { x: ev.clientX, at: stage.x };
  }
  function move(ev: PointerEvent) {
    if (!from) return;
    const by = ev.clientX - from.x;
    if (!dragged && Math.abs(by) < 4) return;
    if (!dragged) el.setPointerCapture(ev.pointerId);
    dragged = true;
    carried = Math.min(1, Math.max(0, from.at + by / GO));
    stage.to(carried);
  }
  function leave() {
    down = false;
    from = null;
    if (carried === null) return;
    stage.release(carried);
    carried = null;
  }
  const hit = () => (dragged ? (dragged = false) : void stage.play(el));
</script>

<svelte:window onpointerup={leave} onpointercancel={leave} />
<button
  bind:this={el}
  class:drawn
  type="button"
  data-switch
  data-themequake
  aria-label="Switch between light and dark"
  title="{stage.e.name}. Press it, or drag the ball"
  style="--w: {W}px; --h: {H}px; --air: {AIR}px"
  onclick={hit}
  onpointerdown={take}
  onpointermove={move}
  onpointerenter={(ev) => (over = ev.pointerType === "mouse")}
  onpointerleave={() => (over = false)}><canvas bind:this={pic} aria-hidden="true"></canvas></button>

<style>
  button {
    position: relative;
    flex: none;
    width: var(--w);
    height: var(--h);
    border-radius: var(--h);
    background: #d9d3c1;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }
  :global(.dark) button {
    background: #12120f;
  }
  button.drawn {
    background: none;
  }
  canvas {
    position: absolute;
    inset: calc(var(--air) * -1);
    width: calc(100% + var(--air) * 2);
    height: calc(100% + var(--air) * 2);
    pointer-events: none;
  }
</style>
