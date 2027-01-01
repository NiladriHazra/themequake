<script lang="ts">
  // for a site that only needs the button: four of the ready-made switches, and the way to the rest
  import { onMount } from "svelte";
  import Button from "$lib/kit/Button.svelte";
  import Look from "$lib/site/Look.svelte";
  import { stage } from "$lib/stage.svelte";
  import { looks } from "$lib/switches";

  let ready = $state(false);
  let box: HTMLElement;
  onMount(() => {
    let end = () => {};
    // they come in just before they are needed
    const eye = new IntersectionObserver(async ([x]) => {
      if (!x!.isIntersecting) return;
      eye.disconnect();
      end = stage.join((await import("$themequake/switches/index.js")).theme);
      ready = true;
    }, { rootMargin: "600px" });
    eye.observe(box);
    return () => (eye.disconnect(), end());
  });
</script>

<section id="switches" bind:this={box}>
  <div class="head">
    <div>
      <h2 class="title">Only need the button?</h2>
      <p>Ready-made switches that remember the choice and work with a keyboard and a screen reader.</p>
    </div>
    <Button href="/switches">See all {looks.length} switches</Button>
  </div>
  <ul>
    {#each looks.slice(0, 4) as l (l.look)}<li><Look {l} {ready} /></li>{/each}
  </ul>
</section>

<style>
  section {
    scroll-margin-top: calc(var(--bar-h) + 24px);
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
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 32px 20px;
  }
  @media (max-width: 1180px) {
    ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 560px) {
    ul {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
