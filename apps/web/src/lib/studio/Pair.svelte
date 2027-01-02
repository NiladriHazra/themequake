<script lang="ts">
  // the same moment twice, with as little and as much of a setting as there can be
  import type { Control, Setting } from "$themequake/index.js";
  import { sizes } from "./pages";
  import type { Editor } from "./editor.svelte";

  let { ed, name, c }: { ed: Editor; name: string; c: Control } = $props();
  // something clearly different from how it was made
  const other = $derived(parseInt(String(c.value).slice(1, 3), 16) > parseInt(String(c.value).slice(5, 7), 16) ? "#3d7bff" : "#ff6a2b");
  const pair = $derived<Setting[]>(name === "speed" ? [0.5, 2] : c.near === 0 ? [] : c.type === "color" ? [c.value, other] : c.type === "choice" ? c.choices!.slice(0, 2) : c.type === "seed" ? [((Number(ed.opts[name]) + 11) % 99) + 1, ((Number(ed.opts[name]) + 42) % 99) + 1] : [c.min ?? 0, c.max ?? 1]);
  const [w, h] = $derived(sizes[ed.device]);
  const wide = $derived(ed.device === "phone" ? 240 : 340);
  let there = $state<boolean[]>([]);
  // the middle of what happens, not too close to an edge
  const eye = $derived<[number, number]>(c.eye ?? [Math.min(0.72, Math.max(0.28, ed.spot[0])), Math.min(0.64, Math.max(0.36, ed.spot[1]))]);
  const picture = (v: Setting, i: number) => (to: HTMLCanvasElement) => {
    there[i] = false;
    return ed.glance(`hint ${name} ${i}`, to, { [name]: v }, c.at ?? ed.e.best, () => (there[i] = true), c.near || 1, eye, c.move);
  };
</script>

{#if pair.length}
  <div class="pair" style:--eye="{c.near && c.near > 1 ? 50 : eye[1] * 100}%">
    {#each pair as v, i (i)}
      <figure>
        <canvas class:there={there[i]} width={wide} height={Math.round((wide * h) / w)} {@attach picture(v, i)}></canvas>
        <figcaption>{#if c.ends}{c.ends[i]}{:else if c.type === "color"}{i ? "Another colour" : "As made"}{:else if c.type === "choice"}{v}{:else if c.type === "seed"}No. {v}{:else}{i ? "Most" : "Least"}, {v}{/if}</figcaption>
      </figure>
    {/each}
  </div>
{/if}

<style>
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 12px;
  }
  figure {
    margin: 0;
  }
  canvas {
    display: block;
    width: 100%;
    border-radius: 7px;
    opacity: 0;
    transition: opacity 0.2s;
  }
  /* in the panel of a phone a whole page would push the settings out of sight */
  @media (pointer: coarse) and (max-width: 760px) {
    canvas {
      aspect-ratio: 1;
      object-fit: cover;
      object-position: 50% var(--eye);
    }
  }
  .there {
    opacity: 1;
  }
  figure {
    border-radius: 7px;
    background: var(--soft);
  }
  figcaption::first-letter {
    text-transform: uppercase;
  }
  figcaption {
    padding: 5px 2px 5px;
    text-align: center;
    text-wrap: balance;
    color: var(--ink);
    background: var(--raised);
  }
</style>
