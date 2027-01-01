<script lang="ts">
  // a cover with the real film under it. the film comes up while you point at the button it sits in, or always with `auto`
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import Cover from "$lib/site/Cover.svelte";
  import { find } from "$lib/effects";
  import moments from "$lib/moments.json";
  import { stage } from "$lib/stage.svelte";

  let { id, soon = false, auto = false }: { id: string; soon?: boolean; auto?: boolean } = $props();
  let film: HTMLVideoElement;
  let seen = $state(false);
  let over = $state(false);
  let quiet = $state(true);
  // the cover stays until the film really moves, so its empty first frame is never seen
  let live = $state(false);
  const on = $derived(!quiet && seen && (auto || over) && !stage.running && !stage.held);

  onMount(() => {
    quiet = calm();
    const eye = new IntersectionObserver(([x]) => (seen = x!.isIntersecting), { rootMargin: "80px" });
    eye.observe(film);
    const host = film.closest("button");
    // a finger has no hover: there the cover stays put and a tap plays the real thing
    const look = () => (over = !!host?.matches(matchMedia("(hover: hover)").matches ? ":hover, :focus-visible" : ":focus-visible"));
    const kinds = ["pointerenter", "pointerleave", "focus", "blur"];
    kinds.forEach((k) => host?.addEventListener(k, look));
    look();
    return () => {
      eye.disconnect();
      kinds.forEach((k) => host?.removeEventListener(k, look));
    };
  });
  $effect(() => {
    if (on) film.play().catch(() => {});
    else {
      live = false;
      film.pause();
    }
  });
  // a film goes to night and back with a short rest after each, and starts at the very moment its cover was taken
  const REST = 0.45;
  function begin() {
    const dark = document.documentElement.classList.contains("dark");
    const half = film.duration / 2;
    film.currentTime = (dark ? half : 0) + ((moments as Record<string, number[]>)[id]?.[+dark] ?? find(id)!.best) * (half - REST);
  }
</script>

<Cover {id} {soon} />
<video bind:this={film} class:live onplaying={() => (live = on)} src="/films/{id}.mp4" muted loop playsinline preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true" onloadedmetadata={begin}></video>

<style>
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.3s;
  }
  .live {
    opacity: 1;
  }
</style>
