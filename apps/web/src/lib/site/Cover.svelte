<script lang="ts">
  // the poster of an effect: its name, half way through being done in by it. one for the light page, one for the dark
  let { id, soon = false, sizes = "(max-width: 700px) 100vw, (max-width: 1060px) 50vw, 400px" }: { id: string; soon?: boolean; sizes?: string } = $props();
</script>

<img class="day" src="/covers/960/{id}.webp" srcset="/covers/960/{id}.webp 960w, /covers/{id}.webp 1920w" {sizes} alt="" width="1920" height="1080" loading={soon ? "eager" : "lazy"} decoding="async" />
<img class="night" src="/covers/960/{id}-night.webp" srcset="/covers/960/{id}-night.webp 960w, /covers/{id}-night.webp 1920w" {sizes} alt="" width="1920" height="1080" loading="lazy" decoding="async" />

<style>
  img {
    display: block;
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
