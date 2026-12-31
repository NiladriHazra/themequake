<script lang="ts">
  // a number you can drag, type or nudge with the arrow keys
  interface Props {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    made?: number;
    onset: (v: number) => void;
  }
  let { label, value, min, max, step, made, onset }: Props = $props();
  let bar: HTMLDivElement;
  let from: { x: number; v: number; moved: boolean } | null = null;
  let typed = $state<string | null>(null);

  const places = $derived(String(step).split(".")[1]?.length ?? 0);
  const part = $derived((value - min) / (max - min));
  const set = (v: number) => onset(+Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)).toFixed(places));
  const under = (x: number) => {
    const b = bar.getBoundingClientRect();
    return min + ((x - b.x) / b.width) * (max - min);
  };
  function down(e: PointerEvent) {
    if (e.button) return;
    bar.setPointerCapture(e.pointerId);
    from = { x: e.clientX, v: value, moved: false };
  }
  function move(e: PointerEvent) {
    if (!from) return;
    const far = e.clientX - from.x;
    if (Math.abs(far) > 2) from.moved = true;
    // shift is for small changes
    if (from.moved) set(from.v + (far / bar.clientWidth) * (max - min) * (e.shiftKey ? 0.15 : 1));
  }
  function up(e: PointerEvent) {
    if (from && !from.moved) set(under(e.clientX));
    from = null;
  }
  function key(e: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    set(value + by * step * (e.shiftKey ? 10 : 1));
  }
  function say() {
    const v = parseFloat(typed ?? "");
    typed = null;
    if (Number.isFinite(v)) set(v);
  }
</script>

<div class="field">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="bar"
    bind:this={bar}
    role="slider"
    tabindex="0"
    aria-label={label}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={() => (from = null)}
    onkeydown={key}
    ondblclick={() => made !== undefined && onset(made)}
  >
    <span class="fill" style:width="{part * 100}%"></span>
    {#if made !== undefined && made !== value}<span class="made" style:left="{((made - min) / (max - min)) * 100}%"></span>{/if}
    <span class="label">{label}</span>
  </div>
  <input
    aria-label="{label}, typed"
    inputmode="decimal"
    value={typed ?? value.toFixed(places)}
    onfocus={(e) => e.currentTarget.select()}
    oninput={(e) => (typed = e.currentTarget.value)}
    onblur={say}
    onkeydown={(e) => {
      if (e.key === "Enter") e.currentTarget.blur();
      else key(e);
    }}
  />
</div>

<style>
  .field {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 54px;
    gap: 6px;
  }
  .bar {
    position: relative;
    height: 34px;
    border-radius: 9px;
    background: var(--sunk);
    overflow: hidden;
    cursor: ew-resize;
    touch-action: pan-y;
    user-select: none;
  }
  .fill {
    position: absolute;
    inset: 0 auto 0 0;
    background: color-mix(in srgb, var(--ink) 15%, transparent);
    border-right: 2px solid var(--ink);
  }
  .made {
    position: absolute;
    bottom: 3px;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: 50%;
    background: var(--lit);
  }
  .label {
    position: relative;
    display: block;
    line-height: 34px;
    padding-left: 11px;
    font-weight: 500;
  }
  input {
    width: 100%;
    height: 34px;
    border: 0;
    border-radius: 9px;
    background: var(--sunk);
    text-align: center;
    font-variant-numeric: tabular-nums;
    font-weight: 500;
  }
  @media (pointer: coarse) {
    .bar,
    input {
      height: 44px;
    }
    .label {
      line-height: 44px;
    }
    input {
      font-size: 16px;
    }
  }
</style>
