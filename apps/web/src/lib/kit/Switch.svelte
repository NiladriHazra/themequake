<script lang="ts">
  // the theme switch: the sun rolls across and comes out the other side as the moon
  import { stage } from "$lib/stage.svelte";
  import Mark from "./Mark.svelte";
</script>

<button class="switch" type="button" data-switch aria-label="Switch between light and dark" onclick={(e) => stage.play(e.currentTarget)}><span><Mark size={26} /></span></button>

<style>
  .switch {
    width: 66px;
    height: 38px;
    padding: 5px;
    border-radius: 19px;
    background: var(--soft);
    box-shadow: inset 0 1px 3px #0b0e1a1f, inset 0 0 0 1px #0b0e1a0a;
    transition: background-color 0.15s;
  }
  .switch:hover {
    background: var(--press);
  }
  span {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    color: #ffb800;
    transition: translate 0.55s var(--spring), rotate 0.55s var(--spring), color 0.3s, scale 0.35s var(--spring);
  }
  :global(.dark) span {
    translate: 28px;
    rotate: 360deg;
    color: #e9edff;
  }
  .switch:active span {
    scale: 0.86;
  }
</style>
