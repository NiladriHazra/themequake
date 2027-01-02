<script lang="ts">
  // the small made thing beside a word in the header (tools/header): a ball in a groove that lies on the side the page is on,
  // or a page whose corner turns over. point at the word and the page turns; the ball only leans, for it says where the page is and is not the way to change that
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { hold, turn } from "$themequake/core/queue.js";
  import { easel, motor, moves, Spring, type Cells, type Easel } from "$lib/frames";
  import { stage } from "$lib/stage.svelte";

  let { kind, on, hint = 0 }: { kind: "toggle" | "sheet"; /** The word beside it is pointed at. */ on: boolean; /** Another number here, and it moves once by itself. */ hint?: number } = $props();
  const w = $derived(kind === "toggle" ? 54 : 40), h = $derived(kind === "toggle" ? 34 : 40);
  let pic: HTMLCanvasElement;
  let pen: Easel | null = null;
  let moving = $state(false);
  let shown = $state(false);
  const far = new Spring(0, 150, 15);
  // the corner already stands up a little, so you see what it is
  const REST = 4 / 12;
  const night = $derived(stage.x > 0.5);
  const cells: Cells = $derived(kind === "toggle" ? { y: 424, w: 54, h: 34, row: 6 } : { y: 526, w: 40, h: 40, row: 8, from: +night * 13 });
  const to = $derived(kind === "sheet" ? (on || shown ? 1 : REST) : Math.abs(stage.x - (on || shown ? 0.24 : 0)));
  const go = motor((s) => {
    if (!pen) return false;
    const still = far.go(to, s, calm()), at = Math.min(1, Math.max(0, far.at));
    const seen = !still || at !== (kind === "toggle" ? +night : REST);
    if (seen || moving) pen.clear(), pen.put(cells, at * (kind === "toggle" ? 16 : 12));
    moving = seen;
    return !still;
  });
  $effect(() => {
    void to;
    void night;
    go.wake();
  });
  $effect(() => {
    if (!hint || calm()) return;
    // nothing else is set up while it moves
    let busy = true;
    const go = hold(() => busy);
    shown = true;
    const back = setTimeout(() => (shown = false), 750);
    const end = setTimeout(() => ((busy = false), go()), 1600);
    return () => (clearTimeout(back), clearTimeout(end), go());
  });
  const ready = () => moves(cells, kind === "toggle" ? 17 : 26).then((img) => pen || !pic || ((pen = easel(pic, w, h, img)), (far.at = kind === "toggle" ? Math.round(stage.x) : REST), go.wake()), () => {});
  $effect(() => void (on && ready()));
  onMount(() => {
    turn(ready, 3);
    return go.stop;
  });
</script>

<span class={kind} class:moving style:width="{w}px" style:height="{h}px" aria-hidden="true"><canvas class="pic" bind:this={pic}></canvas></span>

<style>
  span {
    position: relative;
    flex: none;
    display: block;
    pointer-events: none;
    isolation: isolate;
  }
  /* it lies in a pocket that was cut for it */
  span::after {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 3px 6px;
    border-radius: 4px;
    background: #6b60450f;
    box-shadow: inset 0 1px 2px #4a432f57, 0 1px 0 #fffc;
  }
  .toggle::after {
    inset: 4px 6px;
    border-radius: 13px;
  }
  :global(.dark) span::after {
    background: #0003;
    box-shadow: inset 0 1px 2px #000c, 0 1px 0 #ffffff1c;
  }
  span::before,
  .pic {
    content: "";
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  span::before {
    background: image-set(url("/page/header/rest.webp") 2x, url("/page/header/rest-3x.webp") 3x) 0 -128px / 196px 168px no-repeat;
  }
  .toggle::before {
    background-position: -128px -64px;
  }
  :global(.dark) .sheet::before {
    background-position-x: -40px;
  }
  :global(.dark) .toggle::before {
    background-position-y: -98px;
  }
  .pic {
    visibility: hidden;
  }
  .moving .pic {
    visibility: visible;
  }
</style>
