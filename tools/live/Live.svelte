<script lang="ts">
  // the page as one file that runs anywhere: the same opening, the same parts, the same effects and the same editor as the site
  import { onMount, tick, type Component } from "svelte";
  import { effects } from "$lib/effects";
  import Bar from "$lib/site/Bar.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import Library from "$lib/site/Library.svelte";
  import { stage } from "$lib/stage.svelte";

  // the effect that is open in the editor
  let open = $state("");
  // the editor and the effects that are not on show come when somebody asks for the editor, or is about to
  let Studio = $state.raw<Component<{ id: string }> | null>(null);
  let coming: Promise<unknown> | null = null;
  const bring = () => (coming ??= Promise.all([import("$lib/studio/Studio.svelte"), import("$lib/resting")]).then(([m]) => (Studio = m.default)).catch((e) => ((coming = null), Promise.reject(e))));
  const soon = (ev: Event) => void ((ev.target as Element).closest?.('[href^="/studio/"], [aria-label^="Customize"]') && bring().catch(() => {}));
  onMount(() => {
    const first = (window as unknown as { __first?: string }).__first;
    if (first) void to(`/studio/${first}`);
  });
  $effect(() => (open ? undefined : stage.start()));
  let turns = 0;
  async function to(path: string) {
    const was = open;
    const next = path.match(/^\/studio\/([\w-]+)/)?.[1] ?? "";
    const turn = ++turns;
    if (next) await bring();
    // somebody went on to something else while it was on its way
    if (turn !== turns) return;
    open = next;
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

<svelte:window onkeydown={keys} onpointerover={soon} onfocusin={soon} onclick={go} ongo={(ev: Event) => to((ev as CustomEvent<string>).detail)} />
{#if open && Studio}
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
