<script lang="ts">
  // one effect, filmed for real. it plays by itself; a click does the same to this page
  import { code } from "$lib/code";
  import { sets, type Entry, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let { e, soon, onset }: { e: Entry; soon: boolean; onset: (set: SetId) => void } = $props();
  const mine = $derived(stage.panel && stage.id === e.id);
  const set = $derived(sets.find((s) => s.id === e.set)!.name);
</script>

<article>
  <button class="pic" class:mine data-id={e.id} aria-label="Play {e.name} on this page" onpointerenter={() => stage.near(e)} onclick={(ev) => stage.show(e.id, ev)}>
    <Film id={e.id} {soon} at={e.best * e.fx.seconds} />
    <span class="go">Try it on this page</span>
  </button>
  <h3 class="serif">{e.name}</h3>
  <p>{e.line}</p>
  <div class="row">
    <button class="chip" onclick={() => onset(e.set)} aria-label="See every effect of the kind {set}">{set}</button>
    <span class="chip">{e.fx.seconds.toFixed(1)} s</span>
    <span class="do">
      <Button size="s" kind="bare" icon="tune" on={mine || undefined} onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}">Customize</Button>
      <Copy text={code(e, mine ? stage.opts : e.fx.defaults, null, "html")} label="Code" kind="bare" size="s" name="Get the code for {e.name}" />
    </span>
  </div>
</article>

<style>
  .pic {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 8px;
    overflow: hidden;
    transition: scale 0.4s var(--spring), box-shadow 0.2s;
  }
  .pic:active {
    scale: 0.985;
  }
  .mine {
    box-shadow: 0 0 0 3px var(--ground), 0 0 0 5px var(--ring);
  }
  .go {
    position: absolute;
    left: 12px;
    bottom: 12px;
    padding: 6px 9px;
    border-radius: 4px;
    background: var(--lamp);
    color: var(--on);
    opacity: 0;
    translate: 0 6px;
    transition: opacity 0.15s, translate 0.35s var(--spring);
  }
  .pic:hover .go,
  .pic:focus-visible .go {
    opacity: 1;
    translate: 0 0;
  }
  h3 {
    margin-top: 14px;
    font-size: clamp(30px, 2.5vw, 40px);
    line-height: 1.1;
  }
  p {
    margin-top: 10px;
    max-width: 52em;
    color: var(--muted);
    text-wrap: pretty;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    margin-top: 16px;
  }
  .chip {
    display: flex;
    align-items: center;
    height: 26px;
    padding: 0 10px;
    border-radius: 5px;
    background: var(--soft);
    transition: background-color 0.14s;
  }
  button.chip:hover {
    background: var(--press);
  }
  .do {
    display: flex;
    margin: -3px -8px -3px auto;
  }
  @media (pointer: coarse) {
    .chip {
      height: 40px;
      padding: 0 13px;
    }
    .do {
      margin-block: 0;
    }
  }
</style>
