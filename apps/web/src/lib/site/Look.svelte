<script lang="ts">
  // one made switch on a tile of its own. pressing it changes that tile, and nothing else on the page
  import Copy from "$lib/kit/Copy.svelte";
  import type { Look } from "$lib/switches";
  let { l, ready, small = false, night = false, still = false, stand = "" }: { l: Look; ready: boolean; small?: boolean; /** Show a picture of it until it is drawn. */ still?: boolean; /** How it starts. */ night?: boolean; /** Its markup, for a page that shows it before the library has loaded. */ stand?: string } = $props();
</script>

<article class:small>
  {#key night}
    <div class="tile" class:dark={night} class:photo={l.photo} class:still style:--still={still ? `url(/page/switches/${l.look}${small ? "-small" : ""}-${night ? "night" : "day"}.webp)` : null} style:--switch-night={night ? 1 : 0} style:--day={l.day} style:--night={l.night} style:--switch-size={small ? `${l.small ?? 34}px` : `${l.size}cqw`}>
      {#if l.photo}<span class="pic"></span><span class="pic late"></span>{/if}
      {#if stand}{@html `<theme-switch look="${l.look}" within=".tile">${stand}</theme-switch>`}{:else if ready}<theme-switch look={l.look} within=".tile"></theme-switch>{/if}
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
  .still :global(.tq-made:not([data-drawn]) canvas) {
    background: var(--still) center / 100% 100% no-repeat;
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
