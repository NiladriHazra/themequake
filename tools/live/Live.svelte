<script lang="ts">
  // the page for a place without a server of ours: the same opening, the same parts, the same effects, the same switches and the same editor as the site
  import { onMount, tick, type Component } from "svelte";
  import { effects } from "$lib/effects";
  import Bar from "$lib/site/Bar.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import Library from "$lib/site/Library.svelte";
  import Switches from "$lib/site/Switches.svelte";
  import Veil from "$lib/site/Veil.svelte";
  import { stage } from "$lib/stage.svelte";

  // the effect that is open in the editor
  let open = $state("");
  // the editor and the effects that are not on show come when somebody asks for the editor, or is about to
  let Studio = $state.raw<Component<{ id: string }> | null>(null);
  let coming: Promise<unknown> | null = null;
  const bring = () => (coming ??= Promise.all([import("$lib/studio/Studio.svelte"), import("$lib/resting")]).then(([m]) => (Studio = m.default)).catch((e) => ((coming = null), Promise.reject(e))));
  // the page with every switch
  let all = $state(false);
  let Every = $state.raw<Component | null>(null);
  let other: Promise<unknown> | null = null;
  const fetchAll = () => (other ??= import("../../apps/web/src/routes/switches/+page.svelte").then((m) => (Every = m.default)).catch((e) => ((other = null), Promise.reject(e))));
  const ahead = (ev: Event) => void ((ev as CustomEvent<string>).detail === "/switches" && fetchAll().catch(() => {}));
  const soon = (ev: Event) => void ((ev.target as Element).closest?.('[href^="/studio/"], [aria-label^="Customize"]') && bring().catch(() => {}));
  onMount(() => {
    const first = (window as unknown as { __first?: string }).__first;
    if (first) void to(`/studio/${first}`);
  });
  $effect(() => (open || all ? undefined : stage.start()));
  let turns = 0;
  async function to(path: string) {
    const was = open || all;
    const many = path === "/switches";
    const next = path.match(/^\/studio\/([\w-]+)/)?.[1] ?? "";
    const turn = ++turns;
    if (next) await bring();
    if (many) await fetchAll();
    // somebody went on to something else while it was on its way
    if (turn !== turns) return;
    open = next;
    all = many;
    await tick();
    if (many || (was && path === "/")) scrollTo({ top: 0, behavior: "instant" });
    else if (!open) document.getElementById(path.slice(2))?.scrollIntoView({ behavior: was ? "instant" : "smooth" });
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
    if (href === "/" && !open && !all) scrollTo({ top: 0, behavior: "smooth" });
    else void to(href);
  };
  const keys = (e: KeyboardEvent) => e.key === "Escape" && stage.drop();
</script>

<svelte:window onkeydown={keys} onpointerover={soon} onfocusin={soon} onclick={go} ongo={(ev: Event) => to((ev as CustomEvent<string>).detail)} onahead={ahead} />
{#if open && Studio}
  {#key open}<Studio id={open} />{/key}
{:else if all && Every}
  <Every />
{:else}
  <Veil />
  <Bar />
  <main><Hero {any} /><Library><Switches /></Library></main>
{/if}

<style>
  main {
    padding: 0 var(--edge) 120px;
  }
</style>
