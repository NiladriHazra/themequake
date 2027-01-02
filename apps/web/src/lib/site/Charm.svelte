<script lang="ts">
  // the small made thing beside a word in the header (tools/header): a ball in a groove that lies on the side the page is on,
  // or a page whose corner turns over. point at the word and it moves
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { turn } from "$themequake/core/queue.js";
  import { easel, motor, moves, Spring, type Cells, type Easel } from "$lib/frames";
  import { stage } from "$lib/stage.svelte";

  let { kind, on, hint = 0 }: { kind: "toggle" | "sheet"; /** The word beside it is pointed at. */ on: boolean; /** Another number here, and it moves once by itself. */ hint?: number } = $props();
  const w = $derived(kind === "toggle" ? 54 : 40), h = $derived(kind === "toggle" ? 34 : 40);
  let pic: HTMLCanvasElement;
  let pen: Easel | null = null;
  let moving = $state(false);
  let shown = $state(false);
  const far = new Spring(0, 150, 15);
  const night = $derived(stage.x > 0.5);
  const to = $derived(kind === "sheet" ? +(on || shown) : on || shown ? 1 - Math.round(stage.x) : stage.x);
  const go = motor((s) => {
    if (!pen) return false;
    const still = far.go(to, s, calm()), at = Math.min(1, Math.max(0, far.at));
    pen.clear();
    if (kind === "toggle") pen.put({ y: 424, w: 54, h: 34, row: 6 }, at * 16);
    else pen.put({ y: 526, w: 40, h: 40, row: 8, from: +night * 13 } satisfies Cells, at * 12);
    moving = !still || at !== (kind === "toggle" ? +night : 0);
    return !still;
  });
  $effect(() => {
    void to;
    void night;
    go.wake();
  });
  $effect(() => {
    if (!hint || calm()) return;
    shown = true;
    const end = setTimeout(() => (shown = false), 750);
    return () => clearTimeout(end);
  });
  const ready = () => moves().then((img) => pen || !pic || ((pen = easel(pic, w, h, img)), (far.at = kind === "toggle" ? Math.round(stage.x) : 0), go.wake()), () => {});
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
