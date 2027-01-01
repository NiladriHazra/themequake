<script lang="ts">
  // an effect over a small page of its own. at rest it hangs in its best moment, and when it is its turn it goes on from
  // exactly there, all the way round, and stops where it began
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { find } from "$lib/effects";
  import { done, hush, point, seen } from "$lib/reel";
  import Cover from "$lib/site/Cover.svelte";
  import { tiles } from "$lib/tiles";
  import { stage } from "$lib/stage.svelte";

  let { id, soon = false }: { id: string; soon?: boolean } = $props();
  let film: HTMLVideoElement;
  // the picture stays until the film really moves, so an empty first frame is never seen
  let live = $state(false);
  let over = false;
  let start = 0;
  let round = false;

  const REST = 0.45;
  function begin() {
    const half = film.duration / 2;
    start = (stage.x > 0.5 ? half : 0) + find(id)!.best * (half - REST);
    film.currentTime = start;
  }
  const self = {
    play() {
      round = false;
      if (film.readyState > 0) begin();
      film.play().catch(() => {});
    },
    stop() {
      live = false;
      film.pause();
    },
  };
  // back at the moment of the picture: rest there, unless someone is still pointing at it
  function look() {
    const t = film.currentTime;
    if (Math.abs(t - start) > 0.4) round = true;
    else if (round && !over && t >= start) {
      self.stop();
      done(self);
    }
  }

  // no film: the picture is enough, and the others get its turn
  let gone = false;
  const lost = () => ((gone = true), seen(self, false));

  onMount(() => {
    if (calm()) return;
    const e = find(id)!;
    const eye = new IntersectionObserver(([x]) => (stage.sight(e, x!.intersectionRatio > 0.6), seen(self, !gone && x!.intersectionRatio > 0.6)), { threshold: [0, 0.6, 0.61] });
    eye.observe(film);
    const host = film.closest("button");
    // a finger has no hover. there they only take turns, and a tap plays the real thing
    const aim = (ev: Event) => ((over = ev.type === "pointerenter"), point(self, over));
    const mouse = matchMedia("(hover: hover)").matches;
    if (mouse) for (const k of ["pointerenter", "pointerleave"]) host?.addEventListener(k, aim);
    return () => {
      eye.disconnect();
      stage.sight(e, false);
      seen(self, false);
      if (over) point(self, false);
      for (const k of ["pointerenter", "pointerleave"]) host?.removeEventListener(k, aim);
    };
  });
  const busy = $derived(stage.running || stage.held);
  $effect(() => hush(busy));
</script>

<Cover {id} {soon} />
<!-- left out of the picture an effect starts from: what is under it is what the page comes back to -->
<video data-themequake bind:this={film} class:live onplaying={() => (live = true)} ontimeupdate={look} src="{tiles}{id}.mp4" onerror={lost} muted loop playsinline preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true" onloadedmetadata={begin}></video>

<style>
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.25s;
  }
  .live {
    opacity: 1;
  }
</style>
