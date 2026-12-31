<script lang="ts">
  // the sun with a bite taken out of it. what is left after dark is the moon. give it a bite from 0 to 1, or it follows the theme
  let { size = 24, bite }: { size?: number; bite?: number } = $props();
  const id = $props.id();
  const lobes = [150, 184, 218, 252, 286, 320].map((a) => [Math.cos((a * Math.PI) / 180) * 0.86, -Math.sin((a * Math.PI) / 180) * 0.86]);
  const mix = (a: number, b: number) => a + (b - a) * (bite ?? 0);
  const at = $derived(bite === undefined ? undefined : `translate(${mix(21.6, 16.3)}px, ${mix(2.4, 7.7)}px) scale(${mix(3.6, 7.1)})`);
</script>

<svg class="mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
  <mask {id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
    <rect width="24" height="24" fill="#fff" />
    <g class="cut" class:free={at} style:transform={at}>
      <circle r="1" />
      {#each lobes as [x, y]}<circle cx={x} cy={y} r=".31" />{/each}
    </g>
  </mask>
  <circle cx="12" cy="12" r="11" fill="currentColor" mask="url(#{id})" />
</svg>

<style>
  .mark {
    flex: none;
    overflow: visible;
  }
  .cut {
    transform: translate(19.6px, 4.4px) scale(4.9);
    transition: transform 0.6s var(--spring);
  }
  :global(.dark) .cut {
    transform: translate(16.3px, 7.7px) scale(7.1);
  }
  .free {
    transition: none;
  }
</style>
