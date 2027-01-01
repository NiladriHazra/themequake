<script lang="ts">
  // the whole row is the slider. drag it anywhere, tap it, type into the number, or nudge it with the arrows.
  // the small mark is where it was made, and a double click goes back there. past its end it gives a little, like rubber
  interface Props {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    made?: number;
    onset: (v: number) => void;
    onhold?: (held: boolean) => void;
  }
  let { label, value, min, max, step, made, onset, onhold }: Props = $props();
  let bar: HTMLDivElement;
  let held = $state(false);
  let sliding = $state(false);
  let over = $state(0);
  let typed = $state<string | null>(null);
  let wide = $state(0);
  let word = $state(0);
  let num = $state(0);
  let from = { x: 0, v: 0, moved: false };

  const places = $derived(String(step).split(".")[1]?.length ?? 0);
  const part = (v: number) => (v - min) / (max - min);
  const steps = $derived(Math.round((max - min) / step));
  const set = (v: number) => {
    const next = +Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min)).toFixed(places);
    if (next !== value) onset(next);
  };
  const PAD = 7;
  // never a handle through the words
  const at = $derived(PAD + part(value) * (wide - PAD * 2));
  const hidden = $derived(wide > 0 && (at < word + 19 || at > wide - num - 10));
  const under = (x: number) => {
    const b = bar.getBoundingClientRect();
    return min + ((x - b.x - PAD) / (b.width - PAD * 2)) * (max - min);
  };
  function down(e: PointerEvent) {
    if (e.button || (e.target as Element).closest("input")) return;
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
    const wide = bar.clientWidth - PAD * 2;
    // it goes as far as your hand does, and shift makes it ten times as fine
    const want = from.v + ((e.clientX - from.x) / wide) * (max - min) * (e.shiftKey ? 0.1 : 1);
    const past = ((want - Math.min(max, Math.max(min, want))) / (max - min)) * wide;
    over = Math.sign(past) * 9 * (1 - Math.exp(-Math.abs(past) / 90));
    set(want);
  }
  function up(e: PointerEvent) {
    if (!held) return;
    if (!from.moved && e.type === "pointerup") set(under(e.clientX));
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
    if (Number.isFinite(v)) set(v);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="bar"
  class:held
  class:sliding
  class:hidden
  bind:this={bar}
  bind:clientWidth={wide}
  style:--p={part(value)}
  style:--give="{over}px"
  style:transform-origin={over > 0 ? "left" : "right"}
  role="slider"
  tabindex="0"
  aria-label={label}
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onkeydown={key}
  ondblclick={(e) => made !== undefined && !(e.target as Element).closest("input") && onset(made)}
>
  <span class="clip"><i></i></span>
  {#if steps <= 14}<span class="ticks">{#each { length: steps + 1 }, n (n)}<s></s>{/each}</span>{/if}
  {#if made !== undefined && value !== made}<span class="made" style:--m={part(made)}></span>{/if}
  <span class="grip"><b></b></span>
  <span class="label" bind:clientWidth={word}>{label}</span>
  <input
    bind:clientWidth={num}
    aria-label="{label}, typed"
    inputmode="decimal"
    class:mine={made !== undefined && value !== made}
    value={typed ?? value.toFixed(places)}
    size={Math.max(3, (typed ?? value.toFixed(places)).length)}
    onfocus={(e) => e.currentTarget.select()}
    oninput={(e) => (typed = e.currentTarget.value)}
    onblur={say}
    onkeydown={(e) => {
      if (e.key === "Enter") e.currentTarget.blur();
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") key(e);
      else e.stopPropagation();
    }}
  />
</div>

<style>
  .bar {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 36px;
    padding: 0 6px 0 13px;
    border-radius: 8px;
    cursor: ew-resize;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
    transform: scaleX(calc(1 + var(--give) / 280px));
    transition: transform 0.5s var(--spring);
  }
  .sliding {
    transition: none;
  }
  .clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    background: var(--soft);
    transition: background-color 0.15s;
  }
  .clip i {
    position: absolute;
    inset: 0;
    background: var(--fill, color-mix(in oklab, var(--ink) 10%, var(--soft)));
    translate: calc((100% - 14px) * (var(--p) - 1) - 7px * (1 - var(--p))) 0;
    transition: translate 0.4s var(--ease), background-color 0.15s;
  }
  .sliding .clip i,
  .sliding .grip {
    transition-duration: 0s, 0.15s;
  }
  .held {
    --fill: color-mix(in oklab, var(--lamp) var(--lit, 100%), var(--soft));
  }
  :global(.dark) .held {
    --lit: 34%;
  }
  .grip {
    position: absolute;
    inset: 0 7px;
    translate: calc((100%) * (var(--p) - 1)) 0;
    transition: translate 0.4s var(--ease);
    pointer-events: none;
  }
  .grip b {
    position: absolute;
    right: -1.5px;
    top: 50%;
    width: 3px;
    height: 14px;
    border-radius: 2px;
    background: var(--ink);
    opacity: 0.38;
    translate: 0 -50%;
    transition: height 0.35s var(--spring), opacity 0.15s;
  }
  .held .grip b {
    height: 26px;
    opacity: 1;
  }
  .hidden .grip b {
    opacity: 0 !important;
  }
  .ticks {
    position: absolute;
    inset: auto 7px 4px;
    display: flex;
    justify-content: space-between;
    pointer-events: none;
  }
  .ticks s {
    width: 2px;
    height: 2px;
    margin: 0 -1px;
    border-radius: 1px;
    background: var(--ink);
    opacity: 0.28;
  }
  .made {
    position: absolute;
    bottom: 0;
    left: calc(6px + (100% - 14px) * var(--m));
    width: 2px;
    height: 6px;
    border-radius: 2px 2px 0 0;
    background: var(--ink);
    opacity: 0.55;
    pointer-events: none;
  }
  .label {
    position: relative;
    display: block;
    pointer-events: none;
  }
  input {
    position: relative;
    field-sizing: content;
    min-width: 34px;
    height: 24px;
    padding: 0 7px;
    border: 0;
    border-radius: 5px;
    background: none;
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
    cursor: text;
  }
  .mine,
  input:focus {
    color: var(--ink);
  }
  input:focus {
    background: var(--ground);
    outline: none;
  }
  @media (hover: hover) {
    .bar:hover .grip b {
      height: 20px;
      opacity: 0.8;
    }
    .held:hover .grip b {
      height: 26px;
      opacity: 1;
    }
    input:hover {
      background: color-mix(in oklab, var(--ground) 60%, transparent);
    }
  }
  @media (pointer: coarse) {
    .label {
      font-size: 14px;
    }
    .bar {
      height: 44px;
    }
    input {
      font-size: 16px;
      height: 32px;
    }
  }
</style>
