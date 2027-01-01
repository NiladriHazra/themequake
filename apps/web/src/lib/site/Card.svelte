<script lang="ts">
  // one effect: its picture, its name, what happens, and what you can do with it. click the picture and it plays on this page
  import { code, flavours } from "$lib/code";
  import { sets, type Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import { iconOf } from "$lib/kinds";
  import { prefs } from "$lib/prefs.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let { e, soon, onset }: { e: Entry; soon: boolean; onset: (set: Entry["set"]) => void } = $props();
  const mine = $derived(stage.panel && stage.id === e.id);
  const kind = $derived(sets.find((s) => s.id === e.set)!.name);
  const how = $derived(flavours.find((f) => f.id === prefs.how)!.name);
  // getting an effect ready costs a moment, so only for a pointer that stays
  let wait = 0;
  const near = () => (wait = window.setTimeout(() => stage.near(e), 80));
  const off = () => clearTimeout(wait);
</script>

<article>
  <button class="pic" class:mine aria-label="Play {e.name} on this page" onpointerenter={near} onpointerleave={off} onfocus={near} onblur={off} onclick={(ev) => stage.show(e.id, ev)}>
    <Film id={e.id} {soon} />
  </button>
  <h3 class="serif">{e.name}</h3>
  <p>{e.line}</p>
  <div class="row">
    <button class="tag" onclick={() => onset(e.set)} aria-label="Show only {kind}"><Icon name={iconOf(e.set)} size={14} />{kind}</button>
    <span class="tag">{e.fx.seconds.toFixed(1)} s</span>
    <div class="do">
      <Button size="s" kind="bare" icon="tune" on={mine || undefined} onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}">Customize</Button>
      <Copy text={code(e, mine ? stage.opts : e.fx.defaults, null, prefs.how)} label="Copy code" size="s" name="Copy the {how} code for {e.name}" />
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
    background: var(--soft);
    overflow: hidden;
    transition: scale 0.3s var(--ease);
  }
  .pic:active {
    scale: 0.985;
  }
  .mine {
    box-shadow: 0 0 0 3px var(--ground), 0 0 0 5px var(--ring);
  }
  h3 {
    margin-top: 12px;
    font-size: 34px;
    line-height: 1.1;
  }
  p {
    margin-top: 12px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 18px;
  }
  .tag {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    padding: 0 10px;
    border-radius: 5px;
    background: var(--soft);
    white-space: nowrap;
  }
  button.tag {
    padding-left: 8px;
    transition: background-color 0.15s;
  }
  button.tag:hover {
    background: var(--press);
  }
  .do {
    display: flex;
    gap: 2px;
    margin: -4px 0 -4px auto;
  }
  @media (max-width: 480px) {
    /* the kind is in the filter above, and a narrow row has to hold both buttons */
    .row .tag {
      display: none;
    }
    .do {
      margin-left: -10px;
    }
  }
  @media (max-width: 760px) {
    h3 {
      font-size: 30px;
    }
  }
</style>
