<script lang="ts">
  // a disc on a fault line: the two halves have slipped, one is day and one is night
  let { size = 26 }: { size?: number } = $props();
</script>

<svg class="logo" width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
  <path class="day" d="M15.6 1.6A11.4 11.4 0 1 0 9.2 23.5L12.7 16.2 8.9 13.4Z" />
  <path class="night" d="M18.9 4.5A11.4 11.4 0 0 1 12.5 26.4L16.2 18.6 12.4 15.8Z" />
</svg>

<style>
  .logo {
    flex: none;
    overflow: visible;
  }
  path {
    transition: translate 0.6s var(--spring);
  }
  .day {
    fill: currentColor;
  }
  .night {
    fill: currentColor;
  }
  :global(a:hover) > .logo .day {
    translate: -1.2px 1.6px;
  }
  :global(a:hover) > .logo .night {
    translate: 1.2px -1.6px;
  }
</style>
