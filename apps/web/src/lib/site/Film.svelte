<script lang="ts">
  // a film that runs only while it is on screen and the page is not busy being torn up. it starts from the half that matches the theme
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { stage } from "$lib/stage.svelte";

  // `at` is the moment the still shows, in seconds, so the film carries on from the picture
  let { id, soon = false, at = 0 }: { id: string; soon?: boolean; at?: number } = $props();
  let film: HTMLVideoElement;
  let seen = $state(false);
  let quiet = $state(true);
  // the still stays on top until the film really moves, so its empty first frame is never seen
  let live = $state(false);

  onMount(() => {
    quiet = calm();
    const eye = new IntersectionObserver(([x]) => (seen = x!.isIntersecting), { rootMargin: "80px" });
    eye.observe(film);
    return () => eye.disconnect();
  });
  $effect(() => {
    if (quiet) return;
    if (seen && !stage.running && !stage.held) film.play().catch(() => {});
    else film.pause();
  });
  function begin() {
    film.currentTime = at + (at && document.documentElement.classList.contains("dark") ? film.duration / 2 : 0);
  }
</script>

<img class="day" src="/films/{id}.webp" alt="" width="960" height="540" loading={soon ? "eager" : "lazy"} />
<img class="night" src="/films/{id}-night.webp" alt="" width="960" height="540" loading="lazy" />
<video bind:this={film} class:live onplaying={() => (live = true)} src="/films/{id}.mp4" muted loop playsinline preload={soon && !quiet ? "auto" : "none"} disablepictureinpicture tabindex="-1" aria-hidden="true" onloadedmetadata={begin}></video>

<style>
  img,
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  video {
    opacity: 0;
  }
  .live {
    opacity: 1;
  }
  .night,
  :global(.dark) .day {
    display: none;
  }
  :global(.dark) .night {
    display: block;
  }
</style>
