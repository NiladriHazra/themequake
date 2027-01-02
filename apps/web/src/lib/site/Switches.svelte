<script lang="ts">
  // for a site that only needs the button: three of the made switches, and the way to the rest
  import { onMount, tick } from "svelte";
  import Button from "$lib/kit/Button.svelte";
  import Look from "$lib/site/Look.svelte";
  import { EARLY, listen } from "$lib/early";
  import { looks } from "$lib/switches";
  import { isDark } from "$themequake/core/page.js";

  // the three that have a still picture in static/page/switches
  const shown = looks.filter((l) => ["lamp", "shutter", "flap"].includes(l.look));

  let ready = $state(false);
  let night = $state<boolean | "page">("page");
  let turn = $state(0);
  let box: HTMLElement;
  onMount(() => {
    listen();
    // their pictures are fetched once the page has nothing else to do, for whoever jumps straight down here
    const idle = globalThis.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500));
    const fetchAll = () => idle(() => box?.querySelectorAll<HTMLImageElement>(".still img").forEach((i) => i.getClientRects().length && (i.loading = "eager")));
    document.readyState === "complete" ? fetchAll() : addEventListener("load", fetchAll, { once: true });
    // they come in just before they are needed, each time as light or as dark as the page is by then
    const eye = new IntersectionObserver(async ([x]) => {
      if (!x!.isIntersecting) return;
      await import("$themequake/switches/index.js");
      const now = isDark();
      if (night === now) return;
      if (ready) turn++;
      night = now;
      // the tile has to be dark before the switch on it looks
      await tick();
      ready = true;
    }, { rootMargin: "600px" });
    eye.observe(box);
    return () => (eye.disconnect(), removeEventListener("load", fetchAll));
  });
</script>

<svelte:head>{@html `<script>${EARLY}</${"script"}>`}</svelte:head>

<section id="switches" bind:this={box}>
  <div class="head">
    <div>
      <h2 class="title">Only need the button?</h2>
      <p>Switches made like real objects. One tag each, and they work with a keyboard and a screen reader.</p>
    </div>
    <Button href="/switches">See all {looks.length} switches</Button>
  </div>
  <ul>
    {#each shown as l (l.look)}<li><Look {l} {ready} {night} {turn} load="lazy" /></li>{/each}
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
