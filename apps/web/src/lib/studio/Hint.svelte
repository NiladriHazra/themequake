<script lang="ts">
  // what a setting does, before you touch it: the same moment with as little and as much of it as there can be
  import type { Control } from "$themequake/index.js";
  import Pair from "./Pair.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed, name, c, el }: { ed: Editor; name: string; c: Control; el: HTMLElement } = $props();
  let card: HTMLDivElement;
  let y = $state(0);
  let x = $state(0);
  $effect(() => {
    const b = el.getBoundingClientRect();
    x = innerWidth - b.x + 22;
    // beside its row, and never over the clock
    const low = document.querySelector(".dock")?.getBoundingClientRect().y ?? innerHeight;
    y = Math.max(60, Math.min(low - card.offsetHeight - 10, b.y + b.height / 2 - 34));
  });
</script>

<div class="hint" role="tooltip" bind:this={card} style:right="{x}px" style:top="{y}px">
  {#key name + ed.id}
    <h4>{c.label}</h4>
    {#if c.hint}<p>{c.hint}</p>{/if}
    <Pair {ed} {name} {c} />
    <p class="code">In your code: <code>{name}</code></p>
  {/key}
</div>

<style>
  .hint {
    position: fixed;
    z-index: 30;
    width: 372px;
    padding: 14px;
    border-radius: 12px;
    background: var(--raised);
    box-shadow: var(--float), 0 0 0 1px var(--line);
    pointer-events: none;
    transition: top 0.3s var(--ease);
    animation: in 0.2s var(--ease);
  }
  @keyframes in {
    from {
      opacity: 0;
      translate: 8px 0;
    }
  }
  h4 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }
  code {
    font: 400 12px var(--mono);
    color: var(--ink);
  }
  .code {
    margin-top: 10px;
  }
  p {
    margin-top: 4px;
    color: var(--muted);
    text-wrap: pretty;
  }
  @media (prefers-reduced-motion: reduce) {
    .hint {
      animation: none;
    }
  }
</style>
