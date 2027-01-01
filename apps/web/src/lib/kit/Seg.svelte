<script lang="ts" generics="T extends string">
  import type { Snippet } from "svelte";
  // pick one. the tab slides to what you picked
  let { label, items, value, onset, wide = false, face }: { label: string; items: { id: T; name: string }[]; value: T; onset: (v: T) => void; wide?: boolean; face?: Snippet<[{ id: T; name: string }]> } = $props();
  const id = $props.id();
  let row: HTMLDivElement;
  let tab = $state<{ x: number; w: number } | null>(null);
  function place() {
    const on = row?.querySelector<HTMLElement>("[data-on]");
    if (on) tab = { x: on.offsetLeft, w: on.offsetWidth };
  }
  $effect(() => {
    void value;
    place();
  });
  $effect(() => {
    const o = new ResizeObserver(place);
    o.observe(row);
    return () => o.disconnect();
  });
</script>

<div class="seg" class:wide role="radiogroup" aria-label={label} bind:this={row}>
  {#if tab}<span class="tab" style:width="{tab.w}px" style:translate="{tab.x}px"></span>{/if}
  {#each items as i (i.id)}
    <label data-on={i.id === value || undefined}><input type="radio" name={id} value={i.id} checked={i.id === value} onchange={() => onset(i.id)} />{#if face}{@render face(i)}{:else}{i.name}{/if}</label>
  {/each}
</div>

<style>
  .seg {
    position: relative;
    display: inline-flex;
    gap: 2px;
  }
  .wide {
    display: flex;
  }
  .wide label {
    flex: 1;
    padding: 0 6px;
  }
  .tab {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    border-radius: 99px;
    background: var(--press);
    transition: translate 0.45s var(--spring), width 0.3s var(--ease);
  }
  label {
    position: relative;
    display: grid;
    place-items: center;
    height: 32px;
    padding: 0 12px;
    border-radius: 99px;
    color: var(--muted);
    white-space: nowrap;
    cursor: pointer;
    transition: color 0.15s;
  }
  label:hover {
    color: var(--ink);
  }
  [data-on],
  [data-on]:hover {
    color: var(--ink);
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    margin: 0;
    cursor: pointer;
  }
  label:has(:focus-visible) {
    outline: 2px solid var(--ring);
  }
  @media (pointer: coarse) {
    label {
      height: 40px;
    }
  }
</style>
