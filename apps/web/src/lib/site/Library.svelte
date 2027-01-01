<script lang="ts">
  // every component. search, one kind at a time, and the framework every copy button writes for
  import { tick } from "svelte";
  import { effects, picks, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Tools from "$lib/kit/Tools.svelte";
  import { iconOf } from "$lib/kinds";
  import Card from "$lib/site/Card.svelte";

  const all = [...picks, ...effects.filter((e) => !picks.includes(e))];
  const nameOf = (id: string) => sets.find((s) => s.id === id)!.name;
  const kinds = sets.map((s) => ({ ...s, many: s.id === "all" ? all.length : all.filter((e) => e.set === s.id).length })).filter((k) => k.many);
  const text = new Map(all.map((e) => [e.id, `${e.name} ${e.line} ${nameOf(e.set)}`.toLowerCase()]));

  let kind = $state<SetId>("all");
  let find = $state("");
  let box: HTMLElement;
  let field: HTMLInputElement;
  const words = $derived(find.toLowerCase().split(/\s+/).filter(Boolean));
  const list = $derived(all.filter((e) => (kind === "all" || e.set === kind) && words.every((w) => text.get(e.id)!.includes(w))));

  // a shorter list starts at its top, not somewhere below its end
  async function top() {
    await tick();
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ behavior: "instant" });
  }
  const pick = (to: SetId) => ((kind = to), top());
  const clear = () => ((find = ""), (kind = "all"), field.focus());
  function keys(ev: KeyboardEvent) {
    if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || (ev.target as HTMLElement).closest("input, textarea")) return;
    ev.preventDefault();
    field.focus();
  }
</script>

<svelte:window onkeydown={keys} />

<section id="components" aria-label="Components" bind:this={box}>
  <div class="tools" class:many={kinds.length > 8}>
    <label class="find">
      <Icon name="search" size={18} />
      <input type="text" inputmode="search" enterkeyhint="search" placeholder="Search" aria-label="Search components" autocomplete="off" spellcheck="false" bind:this={field} bind:value={find} oninput={top} onkeydown={(ev) => ev.key === "Escape" && find && (ev.stopPropagation(), (find = ""))} />
      <kbd aria-hidden="true">/</kbd>
    </label>
    <div class="how"><Tools small /></div>
    <div class="kinds" role="group" aria-label="Kinds">
      {#each kinds as k (k.id)}
        <button aria-pressed={k.id === kind} onclick={() => pick(k.id)}><Icon name={iconOf(k.id)} size={17} />{k.name}<span>{k.many}</span></button>
      {/each}
    </div>
  </div>
  {#if list.length}
    <ul>
      {#each list as e, i (e.id)}<li><Card {e} soon={i < 6} /></li>{/each}
    </ul>
  {:else}
    <div class="none" role="status">
      <p class="serif">Nothing here matches “{find.trim()}”</p>
      <Button onclick={clear}>Show all {all.length}</Button>
    </div>
  {/if}
</section>

<style>
  section {
    scroll-margin-top: calc(var(--bar-h) - 1px);
    min-height: 100svh;
  }
  .tools {
    position: sticky;
    z-index: 10;
    top: calc(var(--bar-h) - 1px);
    display: grid;
    grid-template-columns: minmax(220px, 300px) minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    margin: 0 calc(var(--edge) * -1);
    padding: 8px var(--edge) 12px;
    background: var(--ground);
  }
  .find {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 40px;
    padding: 0 8px 0 12px;
    border-radius: 8px;
    background: var(--soft);
    color: var(--muted);
    cursor: text;
  }
  .find:focus-within {
    outline: 2px solid var(--ring);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    outline: none;
  }
  input::placeholder {
    color: var(--muted);
    opacity: 1;
  }
  kbd {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: var(--press);
    font: inherit;
  }
  .find:focus-within kbd {
    visibility: hidden;
  }
  .how {
    grid-column: 3;
    grid-row: 1;
    padding: 4px;
    border-radius: 8px;
    background: var(--soft);
  }
  .kinds {
    grid-column: 2;
    grid-row: 1;
    display: flex;
    gap: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    /* the last one fades where the row goes on */
    mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
    padding-right: 28px;
  }
  .kinds button {
    flex: none;
    display: flex;
    align-items: center;
    gap: 7px;
    height: 40px;
    padding: 0 12px 0 10px;
    border-radius: 8px;
    white-space: nowrap;
    transition: background-color 0.15s;
  }
  .kinds button:hover {
    background: var(--soft);
  }
  .kinds [aria-pressed="true"],
  .kinds [aria-pressed="true"]:hover {
    background: var(--lamp);
    color: var(--on);
  }
  .kinds button:focus-visible {
    outline-offset: -2px;
  }
  .kinds span {
    opacity: 0.62;
    font-variant-numeric: tabular-nums;
  }
  /* too many kinds for what is left of the row */
  .many {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .many .how {
    grid-column: 2;
  }
  .many .kinds {
    grid-column: 1 / -1;
    grid-row: 2;
    flex-wrap: wrap;
    mask-image: none;
    padding-right: 0;
    gap: 2px;
  }
  .many .kinds button {
    padding: 0 9px 0 8px;
    gap: 6px;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
    gap: 36px 16px;
    padding-top: 8px;
  }
  .none {
    display: grid;
    justify-items: start;
    gap: 20px;
    padding: 64px 0;
  }
  .none p {
    font-size: 40px;
    line-height: 1.05;
    overflow-wrap: anywhere;
  }
  @media (max-width: 980px) {
    .tools {
      grid-template-columns: minmax(0, 1fr) auto;
      padding-top: 4px;
    }
    .how {
      grid-column: 2;
    }
    .kinds,
    .many .kinds {
      grid-column: 1 / -1;
      grid-row: 2;
      flex-wrap: nowrap;
      margin: 0 calc(var(--edge) * -1);
      padding: 0 28px 0 var(--edge);
      mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
    }
    kbd {
      display: none;
    }
  }
  @media (pointer: coarse) {
    /* anything smaller and a phone zooms in on the field */
    input {
      font-size: 16px;
    }
    .how {
      padding: 0;
    }
  }
</style>
