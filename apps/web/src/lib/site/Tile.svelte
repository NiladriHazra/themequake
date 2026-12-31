<script lang="ts">
  // one effect, filmed for real. it plays by itself; a click does the same to this page
  import { code } from "$lib/code";
  import { sets, type Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let { e, soon }: { e: Entry; soon: boolean } = $props();
  const mine = $derived(stage.panel && stage.id === e.id);
  const set = $derived(sets.find((s) => s.id === e.set)!.name);
</script>

<article>
  <button class="pic" class:mine data-id={e.id} aria-label="Play {e.name} on this page" onpointerenter={() => stage.near(e)} onclick={(ev) => stage.show(e.id, ev)}>
    <Film id={e.id} {soon} at={e.best * e.fx.seconds} />
    <span class="go">Try it on this page</span>
  </button>
  <div class="row">
    <div>
      <h3 class="serif">{e.name}</h3>
      <p>{e.line}</p>
    </div>
    <div class="do">
      <span class="chip">{set}</span>
      <Button size="s" icon="tune" on={mine || undefined} onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}">Customize</Button>
      <Copy text={code(e, mine ? stage.opts : e.fx.defaults, null, "html")} label="Code" kind="soft" size="s" name="Get the code for {e.name}" />
    </div>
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
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px 20px;
    padding-top: 12px;
  }
  .row > div:first-child {
    flex: 1 1 250px;
  }
  h3 {
    font-size: 29px;
    line-height: 1.1;
  }
  p {
    margin-top: 6px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .do {
    display: flex;
    gap: 4px;
  }
  .chip {
    display: flex;
    align-items: center;
    height: 32px;
    padding: 0 11px;
    color: var(--muted);
  }
</style>
