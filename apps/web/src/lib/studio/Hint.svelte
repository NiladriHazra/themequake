<script lang="ts">
  // what a setting does, before you touch it: the same moment with as little and as much of it as there can be
  import type { Control, Setting } from "$themequake/index.js";
  import { sizes } from "./pages";
  import type { Editor } from "./editor.svelte";

  let { ed, name, c, el }: { ed: Editor; name: string; c: Control; el: HTMLElement } = $props();
  const pair = $derived<Setting[]>(name === "speed" || c.type === "color" ? [] : c.type === "choice" ? c.choices!.slice(0, 2) : c.type === "seed" ? [((Number(ed.opts[name]) + 11) % 99) + 1, ((Number(ed.opts[name]) + 42) % 99) + 1] : [c.min ?? 0, c.max ?? 1]);
  const [w, h] = $derived(sizes[ed.device]);
  let card: HTMLDivElement;
  let y = $state(0);
  let x = $state(0);
  let there = $state<boolean[]>([]);
  $effect(() => {
    const b = el.getBoundingClientRect();
    x = innerWidth - b.x + 22;
    y = Math.min(innerHeight - card.offsetHeight - 12, Math.max(64, b.y + b.height / 2 - 34));
  });
  const picture = (v: Setting, i: number) => (to: HTMLCanvasElement) => {
    there[i] = false;
    return ed.glance(`hint ${i}`, to, { [name]: v }, c.at ?? ed.e.best, () => (there[i] = true));
  };
</script>

<div class="hint" role="tooltip" bind:this={card} style:right="{x}px" style:top="{y}px">
  {#key name + ed.id}
    <h4><b>{c.label}</b><code>{name}</code></h4>
    {#if c.hint}<p>{c.hint}</p>{/if}
    {#if pair.length}
      <div class="pair">
        {#each pair as v, i (i)}
          <figure>
            <canvas class:there={there[i]} width={ed.device === "phone" ? 200 : 280} height={Math.round(((ed.device === "phone" ? 200 : 280) * h) / w)} {@attach picture(v, i)}></canvas>
            <figcaption>{v}</figcaption>
          </figure>
        {/each}
      </div>
    {/if}
  {/key}
</div>

<style>
  .hint {
    position: fixed;
    z-index: 30;
    width: 316px;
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
    display: flex;
    justify-content: space-between;
    margin: 0;
    font-size: 12.5px;
    font-weight: 400;
  }
  b {
    font-weight: 600;
  }
  code {
    font: inherit;
    color: var(--muted);
  }
  p {
    margin-top: 4px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 12px;
  }
  figure {
    margin: 0;
    border-radius: 7px;
    background: var(--soft);
  }
  canvas {
    display: block;
    width: 100%;
    border-radius: 7px;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .there {
    opacity: 1;
  }
  figcaption {
    padding: 5px 2px 5px;
    text-align: center;
    text-transform: capitalize;
    background: var(--raised);
  }
  @media (prefers-reduced-motion: reduce) {
    .hint {
      animation: none;
    }
  }
</style>
