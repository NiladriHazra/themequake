<script lang="ts">
  // the page as one file that runs anywhere: the same opening, the same parts and the same effects as the site
  import { onMount } from "svelte";
  import { effects } from "$lib/effects";
  import Bar from "$lib/site/Bar.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import Library from "$lib/site/Library.svelte";
  import { stage } from "$lib/stage.svelte";

  onMount(() => stage.start());
  const any = (ev: MouseEvent) => {
    const rest = effects.filter((e) => e.id !== stage.id);
    stage.show(rest[Math.floor(Math.random() * rest.length)]!.id, ev);
  };
  // there is only this page here
  const go = (ev: MouseEvent) => {
    const to = (ev.target as Element).closest?.("a")?.getAttribute("href");
    if (!to?.startsWith("/")) return;
    ev.preventDefault();
    if (to === "/") scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(to.slice(2))?.scrollIntoView({ behavior: "smooth" });
  };
  const keys = (e: KeyboardEvent) => e.key === "Escape" && stage.drop();
</script>

<svelte:window onkeydown={keys} onclick={go} />
<Bar />
<main><Hero {any} /><Library /></main>

<style>
  main {
    padding: 0 var(--edge) 120px;
  }
  /* that page is not here */
  :global(nav a[href="/switches"]) {
    display: none !important;
  }
  @media (min-width: 761px) and (max-width: 980px) {
    :global(header .brand) {
      left: 168px !important;
    }
  }
</style>
