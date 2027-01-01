<script lang="ts">
  // for a site that only needs the button: three of the made switches, and the way to the rest
  import { onMount } from "svelte";
  import Button from "$lib/kit/Button.svelte";
  import Look from "$lib/site/Look.svelte";
  import { rested } from "$lib/rested";
  import { looks } from "$lib/switches";
  import { isDark } from "$themequake/core/page.js";

  let ready = $state(false);
  let night = $state(false);
  let box: HTMLElement;
  onMount(() => {
    // what they are drawn with is got ready in a quiet moment, long before anyone is down there
    const early = setTimeout(async () => {
      for (const l of looks.slice(0, 3)) {
        await rested();
        const made = await import("$themequake/switches/studio.js");
        for (let n = 0; n < 40 && made.ready(l.look) === false; n++) await new Promise((ok) => setTimeout(ok, 50));
      }
    }, 2500);
    // they come in just before they are needed, each time as light or as dark as the page is by then
    const eye = new IntersectionObserver(async ([x]) => {
      if (!x!.isIntersecting) return;
      night = isDark();
      await import("$themequake/switches/index.js");
      ready = true;
    }, { rootMargin: "600px" });
    eye.observe(box);
    return () => (clearTimeout(early), eye.disconnect());
  });
</script>

<section id="switches" bind:this={box}>
  <div class="head">
    <div>
      <h2 class="title">Only need the button?</h2>
      <p>Switches made like real objects. One tag each, and they work with a keyboard and a screen reader.</p>
    </div>
    <Button href="/switches">See all {looks.length} switches</Button>
  </div>
  <ul>
    {#each looks.slice(0, 3) as l (l.look)}<li><Look {l} {ready} {night} /></li>{/each}
  </ul>
</section>

<style>
  section {
    scroll-margin-top: 88px;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: clamp(28px, 5svh, 44px);
  }
  h2 {
    font-size: clamp(38px, 4.2vw, 60px);
    line-height: 1.02;
  }
  .head p {
    margin-top: 14px;
    color: var(--muted);
    text-wrap: pretty;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 40px 16px;
  }
  @media (max-width: 860px) {
    ul {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
