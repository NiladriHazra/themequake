<script lang="ts">
  // the poster of an effect: its name, half way through being done in by it. one for the light page, one for the dark
  let { id, soon = false }: { id: string; soon?: boolean } = $props();
</script>

<img class="day" src="/covers/{id}.webp" alt="" width="1920" height="1080" loading={soon ? "eager" : "lazy"} decoding="async" />
<img class="night" src="/covers/{id}-night.webp" alt="" width="1920" height="1080" loading="lazy" decoding="async" />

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
