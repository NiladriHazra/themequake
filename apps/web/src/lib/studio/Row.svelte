<script lang="ts">
  // one setting, as whatever it is: a slider, a colour, a choice, or a number to shuffle
  import type { Control, Setting } from "$themequake/index.js";
  import Icon from "$lib/kit/Icon.svelte";
  import Slider from "$lib/kit/Slider.svelte";
  import Tint from "$lib/kit/Tint.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed, name, c, onhint }: { ed: Editor; name: string; c: Control; onhint: (at: { name: string; c: Control; el: HTMLElement } | null) => void } = $props();
  let row: HTMLDivElement;
  const value = $derived(ed.opts[name] ?? c.value);
  const set = (v: Setting) => ed.set(name, v);
  const hold = (held: boolean) => (held ? (onhint(null), ed.hold(c)) : ed.letGo());
  const touch = (v: Setting) => (ed.hold(c), set(v), ed.letGo());
  let spins = $state(0);
  // a finger cannot point without touching, so there the name opens the explanation
  let told = $state(false);
  function shuffle() {
    const { min = 1, max = 99 } = c;
    let next = Number(value);
    while (next === Number(value)) next = min + Math.floor(Math.random() * (max - min + 1));
    spins++;
    touch(next);
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div class="row" bind:this={row} onpointerenter={(ev) => ev.pointerType === "mouse" && !ev.buttons && onhint({ name, c, el: row })} onpointerleave={() => onhint(null)}
  onfocusin={(ev) => (ev.target as Element).matches(":focus-visible") && !(ev.target as Element).matches("input") && onhint({ name, c, el: row })}
  onfocusout={() => onhint(null)}
  onkeydown={(ev) => ev.key.startsWith("Arrow") && onhint(null)}
  onclick={(ev) => c.hint && matchMedia("(pointer: coarse)").matches && (ev.target as Element).closest("[data-word]") && (told = !told)}
>
  {#if c.type === "color"}
    <Tint label={c.label} value={String(value)} made={String(c.value)} hint={c.hint} onset={set} onhold={hold} />
  {:else if c.type === "choice"}
    <div class="choice" role="radiogroup" aria-label={c.label}>
      <span data-word>{c.label}</span>
      <div class="two" style:--n={c.choices!.length} style:--i={c.choices!.indexOf(String(value))}>
        <i></i>
        {#each c.choices! as v (v)}<button role="radio" aria-checked={v === value} onclick={() => touch(v)}>{v}</button>{/each}
      </div>
    </div>
  {:else if c.type === "seed"}
    <div class="seed"><span data-word>{c.label}</span><em class:mine={value !== c.value}>No. {value}</em><button onclick={shuffle} aria-label="{c.label}, number {value}. Shuffle"><i style:rotate="{spins * 180}deg"><Icon name="loop" size={16} /></i>Shuffle</button></div>
  {:else}
    <Slider label={c.label} value={Number(value)} min={c.min ?? 0} max={c.max ?? 1} step={c.step ?? 0.01} made={Number(c.value)} onset={set} onhold={hold} />
  {/if}
  {#if told}<p>{c.hint}</p>{/if}
</div>

<style>
  p {
    padding: 0 0 10px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .choice,
  .seed {
    display: flex;
    align-items: center;
    height: 36px;
  }
  .choice span,
  .seed span {
    flex: 1;
  }
  .two {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    height: 30px;
    padding: 2px;
    border-radius: 8px;
    background: var(--soft);
  }
  .two i {
    position: absolute;
    inset: 2px auto 2px 2px;
    width: calc((100% - 4px) / var(--n));
    border-radius: 6px;
    background: var(--ground);
    box-shadow: 0 1px 2px #0000001f, 0 0 0 0.5px #0000001a;
    translate: calc(100% * var(--i)) 0;
    transition: translate 0.4s var(--spring);
  }
  .two button {
    position: relative;
    padding: 0 16px;
    color: var(--muted);
    text-transform: capitalize;
    transition: color 0.15s;
  }
  .two button:hover,
  .two [aria-checked="true"] {
    color: var(--ink);
  }
  .seed em {
    margin-right: 12px;
    font-style: normal;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }
  .seed .mine {
    color: var(--ink);
  }
  .seed button {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 30px;
    padding: 0 12px 0 10px;
    border-radius: 8px;
    background: var(--soft);
    transition: background-color 0.15s;
  }
  .seed button:hover {
    background: var(--press);
  }
  .seed i {
    transition: rotate 0.6s var(--ease);
  }
  @media (pointer: coarse) {
    .choice,
    .seed {
      height: 48px;
      font-size: 14px;
    }
    .two,
    .seed button {
      height: 38px;
    }
    .row:has(> p) :global([data-word]) {
      text-decoration-color: var(--ink);
    }
    .row :global([data-word]) {
      text-decoration: underline dotted var(--muted);
      text-underline-offset: 4px;
    }
  }
</style>
