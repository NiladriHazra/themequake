<script lang="ts">
  // a film that runs only while it is on screen and the page is not busy being torn up. it starts from the half that matches the theme
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { stage } from "$lib/stage.svelte";

  let { id, soon = false, still = true }: { id: string; soon?: boolean; still?: boolean } = $props();
  let film: HTMLVideoElement;
  let seen = $state(false);
  let quiet = $state(true);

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
    if (still && document.documentElement.classList.contains("dark")) film.currentTime = film.duration / 2;
  }
</script>

{#if still}
  <img class="day" src="/films/{id}.webp" alt="" width="1280" height="720" loading={soon ? "eager" : "lazy"} />
  <img class="night" src="/films/{id}-night.webp" alt="" width="1280" height="720" loading="lazy" />
{/if}
<video bind:this={film} src="/films/{id}.mp4" muted loop playsinline preload={soon ? "auto" : "none"} disablepictureinpicture tabindex="-1" aria-hidden="true" onloadedmetadata={begin}></video>

<style>
  img,
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .night,
  :global(.dark) .day {
    display: none;
  }
  :global(.dark) .night {
    display: block;
  }
</style>
