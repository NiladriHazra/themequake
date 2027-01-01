<script lang="ts">
  // one ready-made switch, working, with the tag that puts it on a page
  import Copy from "$lib/kit/Copy.svelte";
  import type { Look } from "$lib/switches";
  let { l, ready }: { l: Look; ready: boolean } = $props();
</script>

<article class={l.look}>
  <div class="stage" style:--switch-size={l.size ? `${l.size}px` : undefined}>{#if ready}<theme-switch look={l.look}></theme-switch>{/if}</div>
  <div class="foot">
    <div><h3>{l.name}</h3><p>{l.text}</p></div>
    <Copy text={`<theme-switch look="${l.look}"></theme-switch>`} name="Copy the {l.name} tag" />
  </div>
</article>

<style>
  .stage {
    display: grid;
    place-items: center;
    height: clamp(190px, 17vw, 260px);
    border-radius: 10px;
    background: var(--soft);
    --switch-ground: var(--raised);
  }
  .word .stage {
    --switch-text: 52px;
    font-weight: 600;
    letter-spacing: -0.04em;
  }
  .cards .stage {
    height: auto;
    display: block;
    padding: clamp(20px, 6vw, 88px) clamp(16px, 16vw, 260px);
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 16px;
    padding-top: 12px;
  }
  h3 {
    font-size: 14px;
    font-weight: 550;
  }
  p {
    color: var(--muted);
    text-wrap: pretty;
  }
</style>
