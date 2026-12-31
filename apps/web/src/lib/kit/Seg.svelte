<script lang="ts" generics="T extends string">
  // pick one. the tab slides to what you picked
  let { label, items, value, onset, wide = false }: { label: string; items: { id: T; name: string }[]; value: T; onset: (v: T) => void; wide?: boolean } = $props();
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
    <label data-on={i.id === value || undefined}><input type="radio" name={id} value={i.id} checked={i.id === value} onchange={() => onset(i.id)} />{i.name}</label>
  {/each}
</div>

<style>
  .seg {
    position: relative;
    display: inline-flex;
    padding: 3px;
    border-radius: 12px;
    background: var(--soft);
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
    top: 3px;
    bottom: 3px;
    border-radius: 9px;
    background: var(--ground);
    box-shadow: 0 0 0 0.5px #0b0e1a1f, 0 1px 3px #0b0e1a26;
    transition: translate 0.45s var(--spring), width 0.3s var(--ease);
  }
  :global(.dark) .tab {
    background: #3a4057;
    box-shadow: inset 0 1px #ffffff1c, 0 1px 3px #0006;
  }
  label {
    position: relative;
    display: grid;
    place-items: center;
    height: 32px;
    padding: 0 14px;
    border-radius: 9px;
    font-size: 14px;
    font-weight: 540;
    color: var(--muted);
    white-space: nowrap;
    cursor: pointer;
    transition: color 0.15s;
  }
  label:hover,
  [data-on] {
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
