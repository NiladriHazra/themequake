<script lang="ts">
  // the theme switch: a ball in a brass ring, ivory on one side and black on the other (tools/header). press it and the effect plays;
  // or roll it over yourself, and the page goes with it. it is in front of every effect and goes exactly as far as it does
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { turn } from "$themequake/core/queue.js";
  import { easel, motor, moves, Spring, type Cells, type Easel } from "$lib/frames";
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
  // pointed at, it rolls far enough to show what is on its other side. once it was pressed it goes all the way, and leans again when you come back
  const live = $derived(stage.running || stage.held);
  const LEAN = 0.3;
  // the side it was leaning from when it was pressed: it goes on from there at once, and what is left of the way takes as long as the effect
  let side = $state<number | null>(null);
  const to = $derived.by(() => {
    if (carried !== null) return carried;
    if (!live) return Math.abs(stage.x - (over ? LEAN : 0));
    // a little ahead of the effect, so it sets off with the press
    return side === null ? stage.x : Math.abs(side - (LEAN + (1 - LEAN) * (0.1 + 0.9 * Math.abs(stage.x - side))));
  });
  $effect(() => {
    if (!live) side = null;
  });

  // day is picture 2 and night picture 27. what lies outside is for when it rolls a little too far.
  const BALL: Cells = { y: 256, w: 42, h: 42, row: 8 }, DAY = 2, WAY = 25;
  let pen: Easel | null = null;
  // a heavy ball in a ring: it rolls a little too far and comes back
  const ball = new Spring(0, 300, 19);
  const go = motor((s) => {
    if (!pen) return false;
    const still = ball.go(to, s, calm());
    pen.clear();
    pen.put(BALL, Math.min(29, Math.max(0, DAY + ball.at * WAY)), 1, 11, 11);
    // lying still it is the finer photograph underneath
    moving = !still || (ball.at > 0 && ball.at < 1);
    return !still;
  });
  $effect(() => {
    void to;
    go.wake();
  });
  const ready = () =>
    moves(BALL, 30).then((img) => {
      if (pen || !pic) return;
      pen = easel(pic, 64, 64, img);
      ball.at = Math.round(stage.x);
      go.wake();
    }, () => {});
  onMount(() => {
    turn(ready, 2);
    return go.stop;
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
    over = false;
    stage.release(carried);
    carried = null;
  }
  const hit = () => {
    if (dragged) return void (dragged = false);
    if (over && !live) side = Math.round(stage.x);
    over = false;
    stage.play(el);
  };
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
  title="Light or dark. Press it, or roll the ball. Now with {stage.e.name}"
  onclick={hit}
  onpointerdown={take}
  onpointermove={move}
  onpointerenter={(ev) => ((over = ev.pointerType === "mouse"), ready())}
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
    pointer-events: none;
    transition: scale 0.4s var(--spring);
  }
  button::before {
    background: image-set(url("/page/header/rest.webp") 2x, url("/page/header/rest-3x.webp") 3x) 0 -64px / 196px 168px no-repeat;
  }
  :global(.dark) button::before {
    background-position-x: -64px;
  }
  canvas {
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
