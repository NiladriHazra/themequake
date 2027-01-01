<script lang="ts">
  // the filter: what it is set to, and a list of the rest
  import { effects, sets, type SetId } from "$lib/effects";
  import Icon from "$lib/kit/Icon.svelte";
  import { iconOf } from "$lib/kinds";

  let { value, onset }: { value: SetId; onset: (v: SetId) => void } = $props();
  const many = (id: SetId) => (id === "all" ? effects.length : effects.filter((e) => e.set === id).length);
  const kinds = sets.filter((s) => many(s.id));
  const name = $derived(value === "all" ? "All effects" : sets.find((s) => s.id === value)!.name);
  let open = $state(false);
  let box: HTMLElement;
  let head: HTMLButtonElement;
  const pick = (id: SetId) => ((open = false), onset(id), head.focus());
  function keys(ev: KeyboardEvent) {
    if (!open) return;
    if (ev.key === "Escape") return ev.stopPropagation(), (open = false), head.focus();
    const by = ev.key === "ArrowDown" ? 1 : ev.key === "ArrowUp" ? -1 : 0;
    if (!by) return;
    ev.preventDefault();
    const list = [...box.querySelectorAll<HTMLElement>("li button")];
    const at = list.indexOf(document.activeElement as HTMLElement);
    list[(at + by + list.length) % list.length]!.focus();
  }
</script>

<svelte:window onpointerdown={(ev) => open && !box.contains(ev.target as Node) && (open = false)} />

<div class="kinds" role="presentation" bind:this={box} onkeydown={keys}>
  <span>Filter</span>
  <button class="head" aria-expanded={open} onclick={() => (open = !open)} bind:this={head}>{name}<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m1.5 3.800 4.500 4.500 4.500-4.500" fill="none" stroke="currentColor" stroke-width="1.1" /></svg></button>
  {#if open}
    <ul>
      {#each kinds as k (k.id)}
        <li><button aria-pressed={k.id === value} onclick={() => pick(k.id)}><Icon name={iconOf(k.id)} size={16} />{k.id === "all" ? "All effects" : k.name}<i>{many(k.id)}</i></button></li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .kinds {
    position: relative;
    display: flex;
    align-items: center;
  }
  span {
    color: var(--muted);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 12px;
  }
  .head svg {
    transition: rotate 0.35s var(--spring);
  }
  [aria-expanded="true"] svg {
    rotate: 180deg;
  }
  ul {
    position: absolute;
    z-index: 5;
    top: 44px;
    left: 0;
    width: 250px;
    padding: 4px;
    border-radius: 8px;
    background: var(--raised);
    box-shadow: var(--float);
    animation: in 0.3s var(--spring);
  }
  @keyframes in {
    from {
      translate: 0 -8px;
    }
  }
  li button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border-radius: 5px;
    text-align: left;
  }
  li button:hover {
    background: var(--soft);
  }
  [aria-pressed="true"],
  li [aria-pressed="true"]:hover {
    background: var(--lamp);
    color: var(--on);
  }
  i {
    margin-left: auto;
    font-style: normal;
    opacity: 0.6;
  }
  @media (prefers-reduced-motion: reduce) {
    ul {
      animation: none;
    }
  }
</style>
