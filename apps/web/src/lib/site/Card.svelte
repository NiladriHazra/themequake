<script lang="ts">
  // one component: point at it for the film, click it to play it on this page, take the code or change it
  import { onMount } from "svelte";
  import { code, flavours } from "$lib/code";
  import { sets, type Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let { e, soon }: { e: Entry; soon: boolean } = $props();
  const mine = $derived(stage.panel && stage.id === e.id);
  const kind = $derived(sets.find((s) => s.id === e.set)!.name);
  const how = $derived(flavours.find((f) => f.id === prefs.how)!.name);
  let touch = $state(false);
  onMount(() => void (touch = matchMedia("(hover: none)").matches));
  // getting an effect ready costs a moment, so only for a pointer that stays
  let wait = 0;
  const near = () => (wait = window.setTimeout(() => stage.near(e), 160));
  const off = () => clearTimeout(wait);
</script>

<article class:touch>
  <button class="pic" class:mine aria-label="Play {e.name} on this page. {e.line}" onpointerenter={near} onpointerleave={off} onclick={(ev) => stage.show(e.id, ev)}>
    <Film id={e.id} {soon} />
    <span class="go"><Icon name="play" size={16} />Play</span>
  </button>
  <div class="row">
    <h3>{e.name}</h3>
    <span class="kind">{kind}</span>
    <div class="do">
      <Button size="s" kind="bare" icon="tune" on={mine || undefined} onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}" title="Customize" />
      <Copy text={code(e, mine ? stage.opts : e.fx.defaults, null, prefs.how)} label="Code" size="s" name="Copy the {how} code for {e.name}" />
    </div>
  </div>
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
    gap: 4px;
    height: 32px;
    padding: 0 14px 0 9px;
    border-radius: 99px;
    background: #fff;
    color: #0d0d0d;
    font-weight: 550;
    opacity: 0;
    translate: 0 6px;
    transition: opacity 0.15s, translate 0.35s var(--spring);
  }
  .row {
    display: flex;
    align-items: center;
    height: 44px;
    padding-left: 2px;
  }
  h3 {
    flex: 1;
    font-size: 15px;
    font-weight: 550;
  }
  .kind {
    color: var(--muted);
  }
  .do {
    display: flex;
    gap: 2px;
  }
  .pic:focus-visible .go {
    opacity: 1;
    translate: 0 0;
  }
  /* with a mouse the kind gives way to what you can do. told by a class, because the picture of the page has no mouse to ask about */
  article:not(.touch, :hover, :focus-within) .do {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  article:is(.touch, :hover, :focus-within) .kind {
    display: none;
  }
  article:not(.touch) .pic:hover .go {
    opacity: 1;
    translate: 0 0;
  }
</style>
