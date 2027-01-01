<script lang="ts">
  import moments from "$lib/moments.json";
  // the poster of an effect: its name, half way through being done in by it. one for the light page, one for the dark
  let { id, soon = false, sizes = "(max-width: 700px) 100vw, (max-width: 1060px) 50vw, 400px" }: { id: string; soon?: boolean; sizes?: string } = $props();
  // a new effect has no poster at first: the best frame of its film stands in
  const drawn = $derived(id in moments);
  const small = $derived(drawn ? "/covers/960" : "/films");
  const set = (name: string) => (drawn ? `/covers/960/${name}.webp 960w, /covers/${name}.webp 1920w` : undefined);
</script>

<img class="day" src="{small}/{id}.webp" srcset={set(id)} {sizes} alt="" width="1920" height="1080" loading={soon ? "eager" : "lazy"} decoding="async" />
<img class="night" src="{small}/{id}-night.webp" srcset={set(`${id}-night`)} {sizes} alt="" width="1920" height="1080" loading="lazy" decoding="async" />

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
