<script lang="ts">
  // ready-made settings, each shown as what it really looks like
  import type { Setting } from "$themequake/index.js";
  import { presets, shots } from "$lib/presets";
  import type { Editor } from "./editor.svelte";
  import { tiles } from "$lib/tiles";
  import { sizes } from "./pages";

  let { ed }: { ed: Editor } = $props();
  const looks = $derived([{ name: "Original", set: {} as Record<string, Setting> }, ...(presets[ed.id] ?? [])]);
  const same = (set: Record<string, Setting>) => Object.entries({ ...ed.e.fx.defaults, ...set, speed: ed.opts.speed }).every(([k, v]) => ed.opts[k] === v);
  const [w, h] = $derived(sizes[ed.device]);
  let there = $state<Record<string, boolean>>({});
  const [at, near, eye] = $derived(shots[ed.id] ?? [ed.e.best]);
  const picture = (l: (typeof looks)[number], ready: boolean) => (to: HTMLCanvasElement) => {
    if (!ready) return;
    void ed.page;
    return ed.glance(`look ${l.name}`, to, { ...ed.e.fx.defaults, ...l.set }, at, () => (there[l.name] = true), near, eye);
  };
</script>

{#key ed.id + ed.page + ed.device}
  <div class="looks" role="group" aria-label="Looks">
    {#each looks as l (l.name)}
      <button class:on={same(l.set)} aria-pressed={same(l.set)} onclick={() => ed.look(l.set)}>
        <span style:background-image="url({tiles}{ed.id}.webp)"><canvas class:there={there[l.name]} width="220" height={Math.round((220 * h) / w)} {@attach picture(l, ed.ready)}></canvas></span>
        <b>{l.name}</b>
      </button>
    {/each}
  </div>
{/key}

<style>
  .looks {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  button {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    min-width: 0;
    gap: 7px;
    color: var(--muted);
    font-size: 12.5px;
    white-space: nowrap;
    transition: color 0.15s, scale 0.35s var(--spring);
  }
  button:hover,
  .on {
    color: var(--ink);
  }
  button:active {
    scale: 0.96;
  }
  b {
    font-weight: 400;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  span {
    display: block;
    aspect-ratio: 16 / 10.5;
    border-radius: 7px;
    background: var(--soft) center / cover;
    overflow: hidden;
    transition: box-shadow 0.2s;
  }
  button:hover span {
    box-shadow: 0 0 0 2px var(--panel), 0 0 0 3.5px var(--press);
  }
  .on span {
    box-shadow: 0 0 0 2px var(--panel), 0 0 0 4px var(--ring) !important;
  }
  canvas {
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.3s, scale 0.5s var(--ease);
  }
  .there {
    opacity: 1;
  }
  button:hover canvas {
    scale: 1.05;
  }
</style>
