<script lang="ts">
  // the page as one file that runs anywhere: the same opening, the same parts, the same effects and the same editor as the site
  import { tick } from "svelte";
  import { effects } from "$lib/effects";
  import Bar from "$lib/site/Bar.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import Library from "$lib/site/Library.svelte";
  import { stage } from "$lib/stage.svelte";
  import Studio from "$lib/studio/Studio.svelte";

  // the effect that is open in the editor
  let open = $state((window as unknown as { __first: string }).__first);
  $effect(() => (open ? undefined : stage.start()));
  async function to(path: string) {
    const was = open;
    open = path.match(/^\/studio\/([\w-]+)/)?.[1] ?? "";
    await tick();
    if (!open) document.getElementById(path.slice(2))?.scrollIntoView({ behavior: was ? "instant" : "smooth" });
  }
  const any = (ev: MouseEvent) => {
    const rest = effects.filter((e) => e.id !== stage.id);
    stage.show(rest[Math.floor(Math.random() * rest.length)]!.id, ev);
  };
  // there is only this page here
  const go = (ev: MouseEvent) => {
    const href = (ev.target as Element).closest?.("a")?.getAttribute("href");
    if (!href?.startsWith("/") || ev.defaultPrevented) return;
    ev.preventDefault();
    if (href.endsWith(".zip")) return void window.open("https://github.com/NiladriHazra/themequake/tree/main/apps/web/static/themequake", "_blank", "noopener");
    if (href === "/") scrollTo({ top: 0, behavior: "smooth" });
    else void to(href);
  };
  const keys = (e: KeyboardEvent) => e.key === "Escape" && stage.drop();
</script>

<svelte:window onkeydown={keys} onclick={go} ongo={(ev: Event) => to((ev as CustomEvent<string>).detail)} />
{#if open}
  {#key open}<Studio id={open} />{/key}
{:else}
  <Bar />
  <main><Hero {any} /><Library /></main>
{/if}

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
