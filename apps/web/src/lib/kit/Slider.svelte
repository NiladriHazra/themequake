<script lang="ts">
  // drag it, tap it, type it, or nudge it with the arrows. the notch is where it was made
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
  let grip = 0;
  let held = $state(false);
  let typed = $state<string | null>(null);

  const places = $derived(String(step).split(".")[1]?.length ?? 0);
  const part = (v: number) => (v - min) / (max - min);
  const set = (v: number) => onset(+Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)).toFixed(places));
  const R = 11;
  function under(x: number) {
    const b = bar.getBoundingClientRect();
    return min + ((x - b.x - R) / (b.width - R * 2)) * (max - min);
  }
  function down(e: PointerEvent) {
    if (e.button) return;
    bar.setPointerCapture(e.pointerId);
    held = true;
    const v = under(e.clientX);
    // on the knob it stays under your finger, anywhere else it comes to you
    grip = Math.abs(part(v) - part(value)) * bar.clientWidth < 16 ? value - v : 0;
    set(v + grip);
  }
  function key(e: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (e.key === "Home" || e.key === "End") return e.preventDefault(), set(e.key === "Home" ? min : max);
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

<div class="slider" style:--p={part(value)}>
  <span class="label">{label}</span>
  <input
    aria-label="{label}, typed"
    inputmode="decimal"
    value={typed ?? value.toFixed(places)}
    onfocus={(e) => e.currentTarget.select()}
    oninput={(e) => (typed = e.currentTarget.value)}
    onblur={say}
    onkeydown={(e) => (e.key === "Enter" ? e.currentTarget.blur() : e.key.startsWith("Arrow") && !e.key.match(/Left|Right/) && key(e))}
  />
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="bar"
    class:held
    bind:this={bar}
    role="slider"
    tabindex="0"
    aria-label={label}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={value}
    onpointerdown={down}
    onpointermove={(e) => held && set(under(e.clientX) + grip)}
    onpointerup={() => (held = false)}
    onpointercancel={() => (held = false)}
    onkeydown={key}
    ondblclick={() => made !== undefined && onset(made)}
  >
    <span class="track"><i></i></span>
    {#if made !== undefined}<span class="made" style:--m={part(made)}></span>{/if}
    <span class="knob"></span>
  </div>
</div>

<style>
  .slider {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
  }
  .label {
    font-size: 14px;
    font-weight: 520;
  }
  input {
    width: 52px;
    height: 24px;
    padding: 0 6px;
    margin-right: -6px;
    border: 0;
    border-radius: 7px;
    background: none;
    text-align: right;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }
  input:hover {
    background: var(--soft);
  }
  input:focus {
    background: var(--soft);
    color: var(--ink);
    outline: none;
  }
  .bar {
    grid-column: 1 / -1;
    position: relative;
    height: 28px;
    border-radius: 10px;
    cursor: pointer;
    touch-action: pan-y;
    user-select: none;
  }
  .track {
    position: absolute;
    inset: 10px 0;
    border-radius: 4px;
    background: var(--press);
    overflow: hidden;
  }
  .track i {
    position: absolute;
    inset: 0 auto 0 0;
    width: calc(11px + (100% - 22px) * var(--p));
    background: var(--ink);
  }
  .made {
    position: absolute;
    top: 12px;
    left: calc(9px + (100% - 22px) * var(--m));
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--lamp);
  }
  .knob {
    position: absolute;
    top: 3px;
    left: calc((100% - 22px) * var(--p));
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 0.5px #0b0e1a33, 0 1px 2px #0b0e1a33, 0 3px 8px #0b0e1a2e;
    transition: scale 0.35s var(--spring);
  }
  .held .knob {
    scale: 1.18;
  }
  @media (hover: hover) {
    .bar:hover:not(.held) .knob {
      scale: 1.08;
    }
  }
  @media (pointer: coarse) {
    input {
      font-size: 16px;
      height: 30px;
    }
    .bar {
      height: 36px;
    }
    .track {
      inset: 14px 0;
    }
    .knob {
      top: 7px;
    }
    .made {
      top: 16px;
    }
  }
</style>
