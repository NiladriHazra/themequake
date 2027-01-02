<script lang="ts">
  // the theme switch: a ball in a brass ring, ivory on one side and black on the other (tools/header). press it and the effect plays;
  // or roll it over yourself, and the page goes with it. it is in front of every effect and goes exactly as far as it does
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { turn } from "$themequake/core/queue.js";
  import { show, strip } from "$lib/frames";
  import { stage } from "$lib/stage.svelte";

  const GO = 32; // how far a finger takes it from one side to the other
  let el: HTMLButtonElement;
  let pic: HTMLCanvasElement;
  let moving = $state(false);
  let over = $state(false);
  let down = $state(false);
  let carried = $state<number | null>(null);
  let from: { x: number; at: number } | null = null;
  let dragged = false;
  // it leans the way it is about to go
  const live = $derived(stage.running || stage.held);
  const to = $derived(carried ?? (live ? stage.x : Math.abs(stage.x - (over && !carried ? 0.14 : 0))));

  // in the strip day is picture 2 and night picture 27. what lies outside is for when it rolls a little too far
  const MANY = 30, DAY = 2, WAY = 25;
  let g: CanvasRenderingContext2D | null = null;
  let img: HTMLImageElement | null = null;
  let at = 0, speed = 0, last = 0, frame = 0;
  function tick(now: number) {
    const s = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (calm()) (at = to), (speed = 0);
    else
      for (let i = 0; i < 4; i++) {
        // a heavy ball in a ring: it rolls a little too far and comes back
        speed += ((to - at) * 300 - speed * 19) * (s / 4);
        at += speed * (s / 4);
      }
    const still = Math.abs(to - at) < 0.001 && Math.abs(speed) < 0.01;
    if (still) at = to;
    show(g!, img!, MANY, DAY + at * WAY);
    // lying still it is the finer photograph underneath
    moving = !still || (at > 0 && at < 1);
    frame = still ? 0 : requestAnimationFrame(tick);
  }
  $effect(() => {
    void to;
    if (img && !frame) (last = performance.now()), (frame = requestAnimationFrame(tick));
  });
  const fetch = () =>
    strip("ball").then((i) => {
      if (img) return;
      img = i;
      at = Math.round(stage.x);
      (last = performance.now()), (frame ||= requestAnimationFrame(tick));
    }, () => {});
  onMount(() => {
    g = pic.getContext("2d");
    at = to;
    turn(fetch, 2);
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
  class:moving
  class:down
  type="button"
  data-switch
  data-themequake
  aria-label="Switch between light and dark"
  title="{stage.e.name}. Press it, or roll the ball"
  onclick={hit}
  onpointerdown={take}
  onpointermove={move}
  onpointerenter={(ev) => ((over = ev.pointerType === "mouse"), fetch())}
  onpointerleave={() => (over = false)}><canvas bind:this={pic} aria-hidden="true"></canvas></button>

<style>
  button {
    position: relative;
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }
  button::before,
  canvas {
    content: "";
    position: absolute;
    inset: -12px;
    width: 64px;
    height: 64px;
    background: center / 100% 100% no-repeat;
    pointer-events: none;
    transition: scale 0.4s var(--spring);
  }
  button::before {
    background-image: image-set(url("/page/header/ball-day.webp") 2x, url("/page/header/ball-day-3x.webp") 3x);
  }
  :global(.dark) button::before {
    background-image: image-set(url("/page/header/ball-night.webp") 2x, url("/page/header/ball-night-3x.webp") 3x);
  }
  canvas,
  .moving::before {
    visibility: hidden;
  }
  .moving canvas {
    visibility: visible;
  }
  .down::before,
  .down canvas {
    scale: 0.95;
    transition-duration: 0.1s;
  }
</style>
