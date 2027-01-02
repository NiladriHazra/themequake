<script lang="ts">
  // every component, one kind at a time if you like
  import { tick, type Snippet } from "svelte";
  import { effects, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import Kinds from "$lib/site/Kinds.svelte";
  import Find from "$lib/site/Find.svelte";
  import Card from "$lib/site/Card.svelte";
  import Row from "$lib/site/Row.svelte";
  import { cards } from "$lib/cards";

  let { children }: { /** Stands between the row and the rest. */ children?: Snippet } = $props();

  const all = effects;
  const nameOf = (id: string) => sets.find((s) => s.id === id)!.name;
  const text = new Map(all.map((e) => [e.id, `${e.name} ${e.line} ${nameOf(e.set)}`.toLowerCase()]));

  let kind = $state<SetId>("all");
  let box: HTMLElement;

  const words = $derived(prefs.find.toLowerCase().split(/\s+/).filter(Boolean));
  const list = $derived(all.filter((e) => (kind === "all" || e.set === kind) && words.every((w) => text.get(e.id)!.includes(w))));

  // a shorter list starts at its top, not somewhere below its end
  async function pick(to: SetId) {
    kind = to;
    await tick();
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ behavior: "instant" });
  }
  // the ones with a card of their own lie in the row, strongest first, and the rest follows underneath
  const inRow = (id: string) => !!cards[id] && !cards[id]!.grid;
  const top = all.filter((e) => inRow(e.id));
  const open = $derived(top.length > 3 && kind === "all" && !words.length);
  const rest = $derived(open ? list.filter((e) => !inRow(e.id)) : list);
  const clear = () => ((prefs.find = ""), (kind = "all"));
  // what you look for is in all of them
  $effect(() => {
    if (prefs.find) kind = "all";
  });
</script>

<section id="components" aria-label="Effects" bind:this={box}>
  <div class="tools">
    <Kinds value={kind} onset={pick} />
    <div class="find"><Find /></div>
  </div>
  {#if open}<Row best={top} />{/if}
  <div class="between" class:last={!open}>{@render children?.()}</div>
  {#if list.length}
    <ul>
      {#each rest as e, i (e.id)}<li><Card {e} soon={!open && i < 2} onset={pick} /></li>{/each}
    </ul>
  {:else}
    <div class="none" role="status">
      <p class="serif">Nothing here matches “{prefs.find.trim()}”</p>
      <Button onclick={clear}>Show all {all.length}</Button>
    </div>
  {/if}
</section>

<style>
  section {
    min-height: 100svh;
    padding-top: 24px;
    scroll-margin-top: 48px;
    display: flex;
    flex-direction: column;
  }
  /* stays under the header, so the filter is never far away */
  .tools {
    position: sticky;
    z-index: 6;
    top: 72px;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 calc(var(--edge) * -1);
    padding: 0 var(--edge) 12px;
    background: var(--ground);
  }
  .between {
    margin: clamp(88px, 15svh, 150px) 0;
  }
  /* while you look for something, that comes first */
  .last {
    order: 1;
    margin-bottom: 0;
  }
  .find {
    width: 210px;
    margin-left: auto;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 52px 16px;
  }
  li {
    padding-bottom: 8px;
  }
  .none {
    display: grid;
    justify-items: center;
    gap: 24px;
    padding: 18svh 0;
    text-align: center;
  }
  .none p {
    font-size: 34px;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  @media (max-width: 760px) {
    ul {
      grid-template-columns: minmax(0, 1fr);
      gap: 40px;
    }
    .find {
      width: 170px;
    }
  }
  @media (max-width: 420px) {
    .find {
      width: 130px;
    }
  }
</style>
