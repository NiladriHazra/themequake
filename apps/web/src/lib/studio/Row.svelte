<script lang="ts">
  // one setting, as whatever it is: a slider, a colour, a choice, or a number to shuffle
  import { tick } from "svelte";
  import type { Control, Setting } from "$themequake/index.js";
  import Icon from "$lib/kit/Icon.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Slider from "$lib/kit/Slider.svelte";
  import Tint from "$lib/kit/Tint.svelte";
  import Pair from "./Pair.svelte";
  import type { Editor } from "./editor.svelte";

  let { ed, name, c, onhint }: { ed: Editor; name: string; c: Control; onhint: (at: { name: string; c: Control; el: HTMLElement } | null) => void } = $props();
  let row: HTMLDivElement;
  const value = $derived(ed.opts[name] ?? c.value);
  const set = (v: Setting) => ed.set(name, v);
  const hold = (held: boolean) => (held ? (onhint(null), ed.hold(c)) : ed.letGo());
  const touch = (v: Setting) => (ed.hold(c), set(v), ed.letGo());
  // most settings are a multiple of how it was made, and those that are not say what they count
  const unit = $derived(c.unit ?? (c.value === 1 && (c.step ?? 0.01) < 1 && (c.max ?? 1) > 1 ? "×" : ""));
  let spins = $state(0);
  // a finger cannot point without touching, so there the name opens the explanation
  const told = $derived(ed.told === name);
  const finger = () => matchMedia("(pointer: coarse)").matches;
  // one at a time, and the name stays under the finger when the one above it folds away
  async function tell(open: boolean) {
    const was = row.getBoundingClientRect().y;
    ed.told = open ? name : ed.told === name ? "" : ed.told;
    await tick();
    row.closest(".body")?.scrollBy(0, row.getBoundingClientRect().y - was);
  }
  function shuffle() {
    const { min = 1, max = 99 } = c;
    let next = Number(value);
    while (next === Number(value)) next = min + Math.floor(Math.random() * (max - min + 1));
    spins++;
    touch(next);
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div class="row" class:tells={c.hint} bind:this={row} onpointerenter={(ev) => ev.pointerType === "mouse" && !ev.buttons && onhint({ name, c, el: row })} onpointerleave={() => onhint(null)}
  onfocusin={(ev) => (ev.target as Element).matches(":focus-visible") && !(ev.target as Element).matches("input") && onhint({ name, c, el: row })}
  onfocusout={() => onhint(null)}
  onkeydown={(ev) => ev.key.startsWith("Arrow") && onhint(null)}
  onclick={(ev) => c.hint && c.type !== "color" && finger() && (ev.target as Element).closest("[data-word]") && tell(!told)}
>
  {#if c.type === "color"}
    <Tint label={c.label} value={String(value)} made={String(c.value)} hint={c.hint} onset={set} onhold={hold} onopen={(open) => finger() && tell(open)}>{#if told}<Pair {ed} {name} {c} />{/if}</Tint>
  {:else if c.type === "choice"}
    <div class="choice">
      <span data-word>{c.label}</span>
      <Seg calm label={c.label} items={c.choices!.map((v) => ({ id: v, name: v[0]!.toUpperCase() + v.slice(1) }))} value={String(value)} onset={touch} />
    </div>
  {:else if c.type === "seed"}
    <div class="seed"><span data-word>{c.label}</span><em class:mine={value !== c.value}>No. {value}</em><button onclick={shuffle} aria-label="{c.label}, number {value}. Shuffle"><i style:rotate="{spins * 180}deg"><Icon name="loop" size={16} /></i>Shuffle</button></div>
  {:else}
    <Slider label={c.label} value={Number(value)} min={c.min ?? 0} max={c.max ?? 1} step={c.step ?? 0.01} made={Number(c.value)} {unit} onset={set} onhold={hold} />
  {/if}
  {#if told && c.type !== "color"}<div class="told"><p>{c.hint}</p><Pair {ed} {name} {c} /></div>{/if}
</div>

<style>
  .row {
    position: relative;
  }
  /* the one that is being explained */
  .row::before {
    content: "";
    position: absolute;
    inset: 0 -8px;
    border-radius: 9px;
    background: var(--soft);
    opacity: 0;
    transition: opacity 0.15s;
  }
  .row > :global(*) {
    position: relative;
  }
  @media (hover: hover) {
    .row:hover::before {
      opacity: 0.55;
    }
  }
  .tells :global([data-word]) {
    text-decoration: underline dotted color-mix(in oklab, var(--muted) 70%, transparent);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 4px;
    transition: text-decoration-color 0.15s;
  }
  .tells:hover :global([data-word]) {
    text-decoration-color: var(--ink);
  }
  .told {
    padding: 0 0 12px;
  }
  p {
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
  .seed em {
    margin-right: 12px;
    font: 400 12px var(--mono);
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
    .seed button {
      height: 38px;
    }
    .row:has(> .told) :global([data-word]) {
      text-decoration-color: var(--ink);
    }
  }
</style>
