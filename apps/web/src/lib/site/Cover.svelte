<script lang="ts">
  // the best moment of an effect, over its own small page: one on the way to night, one on the way to day
  import { tiles } from "$lib/tiles";
  let { id, soon = false }: { id: string; soon?: boolean } = $props();
</script>

<img class="day" src="{tiles}{id}.webp" alt="" width="1440" height="960" loading={soon ? "eager" : "lazy"} fetchpriority={soon ? "low" : undefined} decoding="async" />
<img class="night" src="{tiles}{id}-night.webp" alt="" width="1440" height="960" loading="lazy" decoding="async" />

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
