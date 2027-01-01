<script lang="ts">
  // what a setting does, before you touch it: the same moment with as little and as much of it as there can be
  import type { Control, Setting } from "$themequake/index.js";
  import { sizes } from "./pages";
  import type { Editor } from "./editor.svelte";

  let { ed, name, c, el }: { ed: Editor; name: string; c: Control; el: HTMLElement } = $props();
  // something clearly different from how it was made
  const other = $derived(parseInt(String(c.value).slice(1, 3), 16) > parseInt(String(c.value).slice(5, 7), 16) ? "#3d7bff" : "#ff6a2b");
  const pair = $derived<Setting[]>(name === "speed" ? [0.5, 2] : c.near === 0 ? [] : c.type === "color" ? [c.value, other] : c.type === "choice" ? c.choices!.slice(0, 2) : c.type === "seed" ? [((Number(ed.opts[name]) + 11) % 99) + 1, ((Number(ed.opts[name]) + 42) % 99) + 1] : [c.min ?? 0, c.max ?? 1]);
  const [w, h] = $derived(sizes[ed.device]);
  let card: HTMLDivElement;
  let y = $state(0);
  let x = $state(0);
  let there = $state<boolean[]>([]);
  $effect(() => {
    const b = el.getBoundingClientRect();
    x = innerWidth - b.x + 22;
    // beside its row, and never over the clock
    const low = document.querySelector(".dock")?.getBoundingClientRect().y ?? innerHeight;
    y = Math.max(60, Math.min(low - card.offsetHeight - 10, b.y + b.height / 2 - 34));
  });
  // the middle of what happens, not too close to an edge
  const eye = $derived<[number, number]>(c.eye ?? [Math.min(0.72, Math.max(0.28, ed.spot[0])), Math.min(0.64, Math.max(0.36, ed.spot[1]))]);
  const picture = (v: Setting, i: number) => (to: HTMLCanvasElement) => {
    there[i] = false;
    return ed.glance(`hint ${i}`, to, { [name]: v }, c.at ?? ed.e.best, () => (there[i] = true), c.near || 1, eye, c.move);
  };
</script>

<div class="hint" role="tooltip" bind:this={card} style:right="{x}px" style:top="{y}px">
  {#key name + ed.id}
    <h4>{c.label}</h4>
    {#if c.hint}<p>{c.hint}</p>{/if}
    {#if pair.length}
      <div class="pair">
        {#each pair as v, i (i)}
          <figure>
            <canvas class:there={there[i]} width={ed.device === "phone" ? 240 : 340} height={Math.round(((ed.device === "phone" ? 240 : 340) * h) / w)} {@attach picture(v, i)}></canvas>
            <figcaption>{#if c.ends}{c.ends[i]}{:else if c.type === "color"}{i ? "Another colour" : "As made"}{:else if c.type === "choice"}{v}{:else if c.type === "seed"}No. {v}{:else}{i ? "Most" : "Least"}, {v}{/if}</figcaption>
          </figure>
        {/each}
      </div>
    {/if}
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
  figcaption::first-letter {
    text-transform: uppercase;
  }
  figcaption {
    padding: 5px 2px 5px;
    text-align: center;
    text-wrap: balance;
    background: var(--raised);
  }
  @media (prefers-reduced-motion: reduce) {
    .hint {
      animation: none;
    }
  }
</style>
