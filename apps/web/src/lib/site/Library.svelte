<script lang="ts">
  // every component, one kind at a time if you like
  import { tick } from "svelte";
  import { effects, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import Kinds from "$lib/site/Kinds.svelte";
  import Find from "$lib/site/Find.svelte";
  import Card from "$lib/site/Card.svelte";
  import Reel from "$lib/site/Reel.svelte";
  import { stage } from "$lib/stage.svelte";

  const all = effects;
  const nameOf = (id: string) => sets.find((s) => s.id === id)!.name;
  const text = new Map(all.map((e) => [e.id, `${e.name} ${e.line} ${nameOf(e.set)}`.toLowerCase()]));

  const LEAD = 11;
  let kind = $state<SetId>("all");
  let box: HTMLElement;

  // over a picture the pointer itself says that it plays: it grows into a play button and follows with a little slack
  let hand: HTMLElement;
  let over = $state(false);
  let at = [0, 0];
  let to = [0, 0];
  let run = 0;
  let then = 0;
  function trail(ms: number) {
    const k = 1 - Math.exp(-Math.min(0.05, (ms - then) / 1000) * 22);
    then = ms;
    at = at.map((v, i) => v + (to[i]! - v) * k);
    hand.style.transform = `translate(${at[0]!.toFixed(1)}px,${at[1]!.toFixed(1)}px)`;
    run = Math.hypot(to[0]! - at[0]!, to[1]! - at[1]!) > 0.2 ? requestAnimationFrame(trail) : 0;
  }
  function aim(ev: PointerEvent) {
    if (ev.pointerType !== "mouse") return;
    const on = !!(ev.target as Element).closest(".pic");
    to = [ev.clientX, ev.clientY];
    if (on && !over) at = to;
    over = on;
    if (!run && over) (then = performance.now() - 16), (run = requestAnimationFrame(trail));
  }
  const words = $derived(prefs.find.toLowerCase().split(/\s+/).filter(Boolean));
  const list = $derived(all.filter((e) => (kind === "all" || e.set === kind) && words.every((w) => text.get(e.id)!.includes(w))));

  // a shorter list starts at its top, not somewhere below its end
  async function pick(to: SetId) {
    kind = to;
    await tick();
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ behavior: "instant" });
  }
  // the strongest are leafed through sideways, and the rest follows underneath. looking for something shows a plain list
  const open = $derived(kind === "all" && !words.length);
  const rest = $derived(open ? list.slice(LEAD) : list);
  const clear = () => ((prefs.find = ""), (kind = "all"));
  // what you look for is in all of them
  $effect(() => {
    if (prefs.find) kind = "all";
  });
</script>

<svelte:window onscroll={() => over && (over = false)} />
<section id="components" aria-label="Effects" bind:this={box} onpointermove={aim} onpointerleave={() => (over = false)}>
  <div class="tools">
    <Kinds value={kind} onset={pick} />
    <div class="find"><Find /></div>
  </div>
  {#if open}<Reel best={all.slice(0, LEAD)} />{/if}
  {#if list.length}
    <ul>
      {#each rest as e, i (e.id)}<li><Card {e} soon={!open && i < 2} onset={pick} /></li>{/each}
    </ul>
  {:else}
    <div class="none" role="status">
      <p class="serif">Nothing here matches “{prefs.find.trim()}”</p>
      <Button onclick={clear}>Show all {all.length}</Button>
    </div>
  {/if}
  <div class="hand" class:over={over && !stage.running} data-themequake aria-hidden="true" bind:this={hand}><i><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.200c0-.9 1-1.500 1.800-1l10 6.300c.8.500.8 1.600 0 2.100l-10 6.300c-.8.500-1.800-.1-1.800-1z" fill="currentColor" /></svg></i></div>
</section>

<style>
  section {
    min-height: 100svh;
    padding-top: 24px;
    scroll-margin-top: 48px;
  }
  /* stays under the header, so the filter is never far away */
  .tools {
    position: sticky;
    z-index: 6;
    top: 72px;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 calc(var(--edge) * -1);
    padding: 0 var(--edge) 12px;
    background: var(--ground);
  }
  .hand {
    position: fixed;
    z-index: 7;
    top: 0;
    left: 0;
    pointer-events: none;
    will-change: transform;
  }
  .hand i {
    position: absolute;
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    margin: -32px;
    border-radius: 50%;
    background: var(--lamp);
    color: var(--on);
    opacity: 0;
    scale: 0.3;
    transition: scale 0.35s var(--spring), opacity 0.12s;
  }
  .over i {
    opacity: 1;
    scale: 1;
  }
  section :global(.pic) {
    cursor: pointer;
  }
  .find {
    width: 210px;
    margin-left: auto;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 52px 16px;
  }
  /* what is far away is not worked out at all */
  li {
    content-visibility: auto;
    contain-intrinsic-size: auto 520px;
    padding-bottom: 8px;
  }
  .none {
    display: grid;
    justify-items: center;
    gap: 24px;
    padding: 18svh 0;
    text-align: center;
  }
  .none p {
    font-size: 34px;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  @media (max-width: 760px) {
    ul {
      grid-template-columns: minmax(0, 1fr);
      gap: 40px;
    }
    .find {
      width: 170px;
    }
  }
  @media (max-width: 420px) {
    .find {
      width: 130px;
    }
  }
</style>
