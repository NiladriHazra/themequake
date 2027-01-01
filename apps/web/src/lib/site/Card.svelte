<script lang="ts">
  // one component: point at it for the film, click it to play it on this page, take the code or change it
  import { code, flavours } from "$lib/code";
  import type { Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let { e, soon }: { e: Entry; soon: boolean } = $props();
  const mine = $derived(stage.panel && stage.id === e.id);
  const how = $derived(flavours.find((f) => f.id === prefs.how)!.name);
  // getting an effect ready costs a moment, so only for a pointer that stays
  let wait = 0;
  const near = () => (wait = window.setTimeout(() => stage.near(e), 160));
  const off = () => clearTimeout(wait);
</script>

<article>
  <button class="pic" class:mine aria-label="Play {e.name} on this page" onpointerenter={near} onpointerleave={off} onclick={(ev) => stage.show(e.id, ev)}>
    <Film id={e.id} {soon} />
    <span class="go"><Icon name="play" size={16} />Play it here</span>
  </button>
  <div class="row">
    <h3>{e.name}</h3>
    <Button size="s" kind="bare" icon="tune" on={mine || undefined} onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}" title="Customize" />
    <Copy text={code(e, mine ? stage.opts : e.fx.defaults, null, prefs.how)} label="Code" kind="bare" size="s" name="Copy the {how} code for {e.name}" />
  </div>
  <p>{e.line}</p>
</article>

<style>
  .pic {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 10px;
    background: var(--soft);
    overflow: hidden;
    transition: scale 0.4s var(--spring);
  }
  .pic:active {
    scale: 0.985;
  }
  .mine {
    box-shadow: 0 0 0 3px var(--ground), 0 0 0 5px var(--ring);
  }
  .go {
    position: absolute;
    left: 10px;
    bottom: 10px;
    display: flex;
    align-items: center;
    gap: 5px;
    height: 30px;
    padding: 0 11px 0 7px;
    border-radius: 6px;
    background: var(--lamp);
    color: var(--on);
    opacity: 0;
    translate: 0 6px;
    transition: opacity 0.15s, translate 0.35s var(--spring);
  }
  .pic:focus-visible .go {
    opacity: 1;
    translate: 0 0;
  }
  @media (hover: hover) {
    .pic:hover .go {
      opacity: 1;
      translate: 0 0;
    }
  }
  .row {
    display: flex;
    align-items: center;
    margin: 8px -8px 0 2px;
  }
  h3 {
    flex: 1;
    font-weight: 400;
    font-size: 15px;
  }
  p {
    margin: 0 2px;
    max-width: 44em;
    color: var(--muted);
    text-wrap: pretty;
  }
</style>
