<script lang="ts">
  // a name, a track with a knob, and the number. drag the knob or anywhere on the row, tap the track, type, or use the arrows.
  // the small mark is where it was made, and a double click goes back there. past its end it gives a little, like rubber
  interface Props {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    made?: number;
    /** Said after the number. "%" shows 0.35 as 35. */
    unit?: string;
    onset: (v: number) => void;
    onhold?: (held: boolean) => void;
  }
  let { label, value, min, max, step, made, unit = "", onset, onhold }: Props = $props();
  let bar: HTMLDivElement;
  let track: HTMLSpanElement;
  let held = $state(false);
  let sliding = $state(false);
  let over = $state(0);
  let typed = $state<string | null>(null);
  let from = { x: 0, v: 0, moved: false };

  const digits = $derived(String(step).split(".")[1]?.length ?? 0);
  const times = $derived(unit === "%" ? 100 : 1);
  // multiples line up under each other, whatever their steps are
  const places = $derived(unit === "%" ? Math.max(0, digits - 2) : unit === "×" ? Math.max(2, digits) : digits);
  const part = (v: number) => (v - min) / (max - min);
  const steps = $derived(Math.round((max - min) / step));
  const set = (v: number) => {
    const next = +Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)).toFixed(digits);
    if (next !== value) onset(next);
  };
  const KNOB = 18;
  const under = (x: number) => {
    const b = track.getBoundingClientRect();
    return min + ((x - b.x - KNOB / 2) / (b.width - KNOB)) * (max - min);
  };
  function down(e: PointerEvent) {
    if (e.button || (e.target as Element).closest(".box")) return;
    // under a finger the name explains itself, and the page can be pushed there
    if (e.pointerType === "touch" && (e.target as Element).closest(".label")) return;
    bar.setPointerCapture(e.pointerId);
    bar.focus({ preventScroll: true });
    held = true;
    onhold?.(true);
    from = { x: e.clientX, v: value, moved: false };
  }
  function move(e: PointerEvent) {
    if (!held) return;
    const dx = e.clientX - from.x;
    if (!from.moved && Math.abs(dx) < 3) return;
    if (!from.moved) (from.moved = true), (from.x = e.clientX), (sliding = true);
    const wide = track.clientWidth - KNOB;
    // it goes as far as your hand does, and shift makes it ten times as fine
    const want = from.v + ((e.clientX - from.x) / wide) * (max - min) * (e.shiftKey ? 0.1 : 1);
    const past = ((want - Math.min(max, Math.max(min, want))) / (max - min)) * wide;
    over = Math.sign(past) * 6 * (1 - Math.exp(-Math.abs(past) / 90));
    set(want);
  }
  function up(e: PointerEvent) {
    if (!held) return;
    if (!from.moved && e.type === "pointerup" && e.clientX > track.getBoundingClientRect().x - 6) set(under(e.clientX));
    held = sliding = false;
    over = 0;
    onhold?.(false);
  }
  function key(e: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (e.key === "Home" || e.key === "End") return e.preventDefault(), e.stopPropagation(), set(e.key === "Home" ? min : max);
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    set(value + by * step * (e.shiftKey ? 10 : 1));
  }
  function say() {
    const v = parseFloat((typed ?? "").replace(",", "."));
    typed = null;
    if (Number.isFinite(v)) set(v / times);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="bar"
  class:held
  class:sliding
  bind:this={bar}
  style:--p={part(value)}
  style:--give="{over}px"
  role="slider"
  tabindex="0"
  aria-label={label}
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  aria-valuetext="{(value * times).toFixed(places)}{unit && ` ${unit}`}"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onkeydown={key}
  ondblclick={(e) => made !== undefined && !(e.target as Element).closest(".box") && onset(made)}
>
  <span class="label" data-word>{label}</span>
  <span class="track" bind:this={track}>
    <i></i>
    {#if steps <= 14}<span class="ticks">{#each { length: steps + 1 }, n (n)}<s></s>{/each}</span>{/if}
    {#if made !== undefined && value !== made}<span class="made" style:--m={part(made)}></span>{/if}
    <b></b>
  </span>
  <label class="box">
  <input
    aria-label="{label}, typed{unit && `, in ${unit}`}"
    inputmode="decimal"
    class:mine={made !== undefined && value !== made}
    value={typed ?? (value * times).toFixed(places)}
    onfocus={(e) => e.currentTarget.select()}
    oninput={(e) => (typed = e.currentTarget.value)}
    onblur={say}
    onkeydown={(e) => {
      if (e.key === "Enter") e.currentTarget.blur();
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") key(e);
      else e.stopPropagation();
    }}
  />{#if unit}<small class:tight={unit.length === 1}>{unit}</small>{/if}
  </label>
</div>

<style>
  .bar {
    --knob: 18px;
    display: grid;
    grid-template-columns: var(--name, 104px) minmax(0, 1fr) 84px;
    align-items: center;
    gap: 10px;
    height: 36px;
    border-radius: 8px;
    cursor: grab;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
  }
  .held {
    cursor: grabbing;
  }
  .bar:focus-visible {
    outline: none;
  }
  .label {
    line-height: 1.2;
  }
  .track {
    position: relative;
    height: 100%;
  }
  .track::before,
  .track i {
    content: "";
    position: absolute;
    top: calc(50% - 2px);
    left: 0;
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: var(--press);
  }
  .track i {
    width: calc(var(--knob) / 2 + (100% - var(--knob)) * var(--p));
    background: var(--ink);
    transition: width 0.35s var(--ease);
  }
  .track b {
    position: absolute;
    top: calc(50% - var(--knob) / 2);
    left: calc((100% - var(--knob)) * var(--p) + var(--give));
    width: var(--knob);
    height: var(--knob);
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 1px #00000024, 0 1px 1px #0000001a, 0 3px 7px -1px #00000047;
    transition: left 0.35s var(--ease), scale 0.35s var(--spring);
  }
  .track b::after {
    content: "";
    position: absolute;
    inset: 5px;
    border-radius: 50%;
    background: #22231f;
    scale: 0.5;
    transition: scale 0.35s var(--spring), background-color 0.15s;
  }
  .held .track b {
    scale: 1.2;
  }
  .held .track b::after {
    scale: 1.3;
    background: #b9e03c;
  }
  .sliding .track i {
    transition: none;
  }
  .sliding .track b {
    transition: scale 0.35s var(--spring);
  }
  .bar:focus-visible .track b {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  .ticks {
    position: absolute;
    inset: calc(50% + 7px) calc(var(--knob) / 2) auto;
    display: flex;
    justify-content: space-between;
  }
  .ticks s {
    width: 2px;
    height: 2px;
    margin: 0 -1px;
    border-radius: 1px;
    background: var(--muted);
  }
  .made {
    position: absolute;
    top: calc(50% - 6px);
    left: calc(var(--knob) / 2 - 1px + (100% - var(--knob)) * var(--m));
    width: 2px;
    height: 12px;
    border-radius: 1px;
    background: var(--muted);
  }
  .box {
    display: flex;
    align-items: center;
    gap: 4px;
    height: 28px;
    padding: 0 8px;
    border-radius: 7px;
    background: var(--soft);
    font: 400 12px var(--mono);
    letter-spacing: -0.03em;
    color: var(--muted);
    cursor: text;
    transition: background-color 0.15s;
  }
  .box:focus-within {
    box-shadow: 0 0 0 1.5px var(--ring);
  }
  small {
    flex: none;
    font: 400 12px var(--sans);
    letter-spacing: 0;
    opacity: 0.85;
  }
  .tight {
    margin-left: -3px;
    font-size: 13.5px;
  }
  input {
    flex: 1;
    width: 0;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    outline: none;
    background: none;
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: inherit;
  }
  .mine,
  input:focus {
    color: var(--ink);
  }
  @media (hover: hover) {
    .bar:hover .track b {
      scale: 1.1;
    }
    .held:hover .track b {
      scale: 1.2;
    }
    .box:hover {
      background: var(--press);
    }
  }
  @media (pointer: coarse) {
    .bar {
      --knob: 24px;
      grid-template-columns: var(--name, 116px) minmax(0, 1fr) 100px;
      gap: 12px;
      height: 48px;
    }
    .label {
      font-size: 14px;
    }
    .track b::after {
      inset: 7px;
    }
    .box {
      height: 36px;
    }
    input {
      font-size: 16px;
    }
  }
</style>
