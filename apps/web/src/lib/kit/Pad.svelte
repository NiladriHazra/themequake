<script lang="ts">
  // where on the page it starts
  type Spot = [number, number];
  let { value, onset }: { value: Spot | null; onset: (v: Spot | null) => void } = $props();
  const spots = [0.06, 0.5, 0.94].flatMap((y) => [0.05, 0.5, 0.95].map((x): Spot => [x, y]));
  const names = ["Top left", "Top", "Top right", "Left", "Center", "Right", "Bottom left", "Bottom", "Bottom right"];
  const is = (s: Spot) => !!value && Math.abs(value[0] - s[0]) < 0.03 && Math.abs(value[1] - s[1]) < 0.03;
</script>

<div class="pad" role="group" aria-label="Starts from">
  {#each spots as s, i (i)}<button class:on={is(s)} aria-pressed={is(s)} aria-label={names[i]} onclick={() => onset(is(s) ? null : s)}></button>{/each}
</div>

<style>
  .pad {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    width: 108px;
    aspect-ratio: 16 / 11;
    padding: 4px;
    border-radius: 12px;
    background: var(--soft);
  }
  button {
    display: grid;
    place-items: center;
    border-radius: 7px;
  }
  button::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--muted);
    transition: scale 0.35s var(--spring), background-color 0.15s;
  }
  button:hover::before {
    scale: 1.8;
    background: var(--ink);
  }
  .on::before {
    scale: 2.4;
    background: var(--ink);
  }
</style>
