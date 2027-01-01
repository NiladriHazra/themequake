<script lang="ts">
  // the theme switch: a sun that turns over and is the moon
  import { stage } from "$lib/stage.svelte";
  import Mark from "./Mark.svelte";
</script>

<button class="switch" type="button" data-switch aria-label="Switch between light and dark" onclick={(e) => stage.play(e.currentTarget)}><Mark size={18} /><span class="day">Light</span><span class="night">Dark</span></button>

<style>
  .switch {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 40px;
    padding: 0 16px 0 13px;
    border-radius: 6px;
    background: var(--lamp);
    color: var(--on);
    transition: background-color 0.15s;
  }
  .switch:hover {
    background: color-mix(in oklab, var(--lamp) 88%, #8fb800);
  }
  .switch :global(svg) {
    transition: rotate 0.6s var(--spring);
  }
  .switch:hover :global(svg) {
    rotate: -24deg;
  }
  .night,
  :global(.dark) .day {
    display: none;
  }
  :global(.dark) .night {
    display: inline;
  }
</style>
