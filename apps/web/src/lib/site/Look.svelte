<script lang="ts">
  // one made switch on a tile of its own. pressing it changes that tile, and nothing else on the page
  import { tick } from "svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import { still } from "$lib/stills";
  import type { Look } from "$lib/switches";

  let { l, ready, small = false, night = false, load = "low", stand = "" }: { l: Look; ready: boolean; small?: boolean; /** How it starts. */ night?: boolean; /** How soon its picture is needed. */ load?: "high" | "low" | "lazy"; /** Its markup, for a page that shows it before the library has loaded. */ stand?: string } = $props();

  // pressed before there is a switch to press. it is done once, as soon as there is
  let tile = $state<HTMLElement>();
  let asked = false;
  $effect(() => {
    if (!ready || !asked) return;
    asked = false;
    tick().then(() => tile?.querySelector<HTMLElement>("theme-switch button")?.click());
  });
</script>

<article class:small>
  {#key night}
    <div class="tile" class:dark={night} class:photo={l.photo} bind:this={tile} style:--switch-night={night ? 1 : 0} style:--day={l.day} style:--night={l.night} style:--switch-size={small ? `${l.small ?? 34}px` : `${l.size}cqw`}>
      {#if l.photo}<span class="pic"></span><span class="pic late"></span>{/if}
      {#if stand}{@html `<theme-switch look="${l.look}" within=".tile">${stand}</theme-switch>`}{:else if ready}<theme-switch look={l.look} within=".tile"></theme-switch>{:else}<button class="wait" aria-label={l.name} onclick={() => (asked = true)}></button>{/if}
      {@html still(l.look, small, night, load)}
    </div>
  {/key}
  {#if !small}
    <h3 class="serif">{l.name}</h3>
    <div class="foot">
      <p>{l.text}</p>
      <Copy text={`<theme-switch look="${l.look}"></theme-switch>`} label="Copy tag" name="Copy the {l.name} tag" />
    </div>
  {/if}
</article>

<style>
  .tile {
    position: relative;
    isolation: isolate;
    container-type: inline-size;
    display: grid;
    place-items: center;
    aspect-ratio: 3 / 2;
    border-radius: 8px;
    overflow: hidden;
    color: #24231f;
    /* the words on the switches are part of the object, not of the page */
    font-family: ui-sans-serif, system-ui, sans-serif;
    /* the wall itself turns too, or the day would shine through at the round corners */
    background: radial-gradient(90% 90% at 24% 0%, #ffffff5c, #fff0) color-mix(in srgb, var(--night) calc(var(--switch-night, 0) * 100%), var(--day));
    transition: color 0.3s;
  }
  .small .tile {
    aspect-ratio: auto;
    height: 104px;
  }
  .tile::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    /* the card goes dark exactly as far as the switch on it has */
    opacity: var(--switch-night, 0);
    background: radial-gradient(90% 90% at 24% 0%, #ffffff12, #fff0) var(--night);
  }
  .tile:global(.dark) {
    background-color: color-mix(in srgb, var(--night) calc(var(--switch-night, 1) * 100%), var(--day));
    color: #f1efe5;
  }
  .tile:global(.dark)::before,
  .tile:global(.dark) .late {
    opacity: var(--switch-night, 1);
  }
  /* a picture of the switch, taken where it will stand, until the switch itself is drawn */
  .tile :global(.still) {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(var(--switch-size) * var(--w));
    height: calc(var(--switch-size) * var(--h));
    margin: calc(var(--switch-size) * var(--h) / -2) 0 0 calc(var(--switch-size) * var(--w) / -2);
    pointer-events: none;
    transition: scale 0.35s cubic-bezier(0.3, 0.7, 0, 1);
  }
  .tile :global(.still > *) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
  }
  /* no word without the thing it is written on */
  .tile :global(.still > img:not([data-in]) + svg),
  .tile:has(:global([data-drawn])) :global(.still) {
    visibility: hidden;
  }
  /* it gives under the finger at once, even if the switch itself needs another moment */
  .tile:has(:global(:is(.tq-made, .wait):active)) :global(.still) {
    scale: 0.965;
    transition-duration: 0.09s;
  }
  .wait {
    width: calc(var(--switch-size) * 1);
    height: calc(var(--switch-size) * 1);
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  @media (prefers-reduced-motion: reduce) {
    .tile :global(.still) {
      transition: none;
    }
  }
  .pic {
    position: absolute;
    inset: 0;
    z-index: -1;
    background: url("/page/switches/day.webp") center / cover;
  }
  .late {
    background-image: url("/page/switches/night.webp");
    opacity: var(--switch-night, 0);
  }
  /* the groove is a layer of its own, so that the drop can bend what shows through it */
  .photo :global(fieldset)::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 99px;
    pointer-events: none;
    background: #f4efe66b;
    backdrop-filter: blur(2px) saturate(1.25);
  }
  .photo:global(.dark):has(:global([data-drawn])) :global(fieldset)::before {
    background: #0b162a80;
  }
  h3 {
    margin-top: 12px;
    font-size: 34px;
    line-height: 1.1;
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 24px;
    margin-top: 8px;
  }
  p {
    color: var(--muted);
    text-wrap: pretty;
  }
  @media (max-width: 760px) {
    h3 {
      font-size: 30px;
    }
  }
</style>
