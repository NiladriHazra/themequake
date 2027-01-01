<script lang="ts">
  // the page as one file that runs anywhere: the same opening, the same parts and the same effects as the site
  import { onMount } from "svelte";
  import { effects } from "$lib/effects";
  import Bar from "$lib/site/Bar.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import { stage } from "$lib/stage.svelte";

  onMount(() => stage.start());
  const any = (ev: MouseEvent) => {
    const rest = effects.filter((e) => e.id !== stage.id);
    stage.show(rest[Math.floor(Math.random() * rest.length)]!.id, ev);
  };
  const keys = (e: KeyboardEvent) => e.key === "Escape" && stage.drop();
</script>

<svelte:window onkeydown={keys} />
<Bar />
<main><Hero {any} /></main>

<style>
  main {
    padding: 0 var(--edge);
  }
  /* what these lead to is not on this page yet */
  :global(nav a[href="/#components"], nav a[href="/switches"], .say a) {
    display: none !important;
  }
  @media (min-width: 761px) and (max-width: 980px) {
    :global(header .brand) {
      left: 82px !important;
    }
  }
</style>
