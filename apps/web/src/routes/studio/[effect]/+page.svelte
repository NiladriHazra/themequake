<script lang="ts">
  import { onMount } from "svelte";
  import { effects, find } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import { pageNames, type PageName } from "$lib/pages";
  import Demo from "$lib/site/Demo.svelte";
  import Dock from "$lib/site/Dock.svelte";
  import Panel from "$lib/site/Panel.svelte";
  import { stage } from "$lib/stage.svelte";

  let { data }: { data: { id: string } } = $props();
  const e = $derived(find(data.id) ?? effects[0]!);
  // svelte-ignore state_referenced_locally
  let page = $state<PageName>(e.page);

  onMount(() => {
    stage.studio = true;
    stage.read(data.id);
    stage.panel = matchMedia("(min-width: 1000px)").matches;
    try {
      const kept = sessionStorage.getItem("page");
      if (pageNames.some((p) => p.id === kept)) page = kept as PageName;
    } catch {}
    const stop = stage.start();
    return () => {
      stop();
      stage.studio = stage.panel = stage.loop = false;
    };
  });
  // the back button changes the effect too
  $effect(() => {
    if (stage.studio && data.id !== stage.id) stage.load(data.id);
  });
  function show(p: PageName) {
    page = p;
    try {
      sessionStorage.setItem("page", p);
    } catch {}
  }
</script>

<svelte:head>
  <title>{e.name}, customized on a full page | Afterdark</title>
  <meta name="description" content="{e.line} Change it on a real page, drag through it and copy the code." />
</svelte:head>

<div class="room" class:beside={stage.panel}>
  <Demo {page} />
</div>
<div class="home" data-afterdark><Button href="/" icon="back" aria-label="All effects" /></div>
{#if stage.panel}<Panel {page} onpage={show} />{/if}
<Dock />

<style>
  .home {
    position: fixed;
    z-index: 2147483100;
    left: 16px;
    bottom: 26px;
    border-radius: 14px;
    box-shadow: var(--float);
    background: var(--raised);
  }
  .home :global(.b) {
    background: none;
  }
  @media (min-width: 1100px) {
    .beside {
      --side: 340px;
    }
  }
  @media (max-width: 1040px) {
    .home {
      bottom: auto;
      top: 14px;
      left: auto;
      right: 104px;
    }
  }
</style>
