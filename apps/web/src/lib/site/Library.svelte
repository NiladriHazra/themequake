<script lang="ts">
  // every component, one kind at a time if you like, and the framework every copy button writes for
  import { tick } from "svelte";
  import { effects, picks, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Tools from "$lib/kit/Tools.svelte";
  import { iconOf } from "$lib/kinds";
  import { prefs } from "$lib/prefs.svelte";
  import Find from "$lib/site/Find.svelte";
  import Card from "$lib/site/Card.svelte";

  const all = [...picks, ...effects.filter((e) => !picks.includes(e))];
  const nameOf = (id: string) => sets.find((s) => s.id === id)!.name;
  const kinds = sets.filter((s) => s.id === "all" || all.some((e) => e.set === s.id));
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
  const clear = () => ((prefs.find = ""), (kind = "all"));
  // what you look for is in all of them
  $effect(() => {
    if (prefs.find) kind = "all";
  });
</script>

<section id="components" aria-label="Components" bind:this={box}>
  <div class="tools">
    <div class="kinds" role="group" aria-label="Kinds">
      {#each kinds as k (k.id)}
        <button aria-pressed={k.id === kind} onclick={() => pick(k.id)}><Icon name={iconOf(k.id)} size={17} />{k.name}</button>
      {/each}
    </div>
    <div class="find"><Find /></div>
    <div class="how"><Tools small /></div>
  </div>
  {#if list.length}
    <ul>
      {#each list as e, i (e.id)}<li><Card {e} soon={i < 6} /></li>{/each}
    </ul>
  {:else}
    <div class="none" role="status">
      <p class="title">Nothing here matches “{prefs.find.trim()}”</p>
      <Button onclick={clear}>Show all {all.length}</Button>
    </div>
  {/if}
</section>

<style>
  section {
    scroll-margin-top: 64px;
    min-height: 100svh;
  }
  .tools {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin: 0 calc(var(--edge) * -1);
    padding: 4px var(--edge) 14px;
    background: var(--ground);
  }
  .find {
    flex: none;
    width: 210px;
    margin-left: auto;
  }
  .how {
    flex: none;
  }
  .kinds {
    display: flex;
    gap: 2px;
    min-width: 0;
    margin-left: -12px;
    padding-right: 28px;
    overflow-x: auto;
    scrollbar-width: none;
    /* the last one fades where the row goes on */
    mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
  }
  .kinds button {
    flex: none;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 13px;
    border-radius: 6px;
    color: var(--muted);
    white-space: nowrap;
    transition: background-color 0.15s, color 0.15s;
  }
  .kinds button:hover {
    color: var(--ink);
  }
  .kinds [aria-pressed="true"] {
    background: var(--soft);
    color: var(--ink);
  }
  .kinds button:focus-visible {
    outline-offset: -2px;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: 32px 20px;
  }
  .none {
    display: grid;
    justify-items: center;
    gap: 24px;
    padding: 18svh 0;
    text-align: center;
  }
  .none p {
    font-size: 32px;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  @media (max-width: 760px) {
    /* the code further down has the same choice */
    .how {
      display: none;
    }
    .kinds {
      margin-left: calc(var(--edge) * -1);
      padding-left: 4px;
    }
  }
  @media (pointer: coarse) {
    .kinds button {
      height: 40px;
    }
  }
</style>
