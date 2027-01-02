<script lang="ts">
  // a colour: a square for how strong and how bright, a rainbow for which one, and the hex if you know it
  import type { Snippet } from "svelte";
  let { label, value, made, hint, onset, onhold, onopen, children }: { label: string; value: string; made?: string; hint?: string; onset: (v: string) => void; onhold?: (held: boolean) => void; onopen?: (open: boolean) => void; children?: Snippet } = $props();
  let open = $state(false);
  type HSV = [number, number, number];
  const toHsv = (hex: string): HSV => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const v = Math.max(r, g, b);
    const d = v - Math.min(r, g, b);
    const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, v ? d / v : 0, v];
  };
  const toHex = ([h, s, v]: HSV) => `#${[5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, "0"); }).join("")}`;
  let mine = $state.raw<HSV>([0, 0, 0]);
  $effect.pre(() => {
    // grey has no hue of its own: keep the one the hand left it on
    if (toHex(mine) !== value) mine = toHsv(value);
  });
  const put = (c: HSV) => {
    mine = c;
    onset(toHex(c));
  };
  const near = (v: number) => Math.min(1, Math.max(0, v));
  function drag(use: (x: number, y: number) => void) {
    const go = (e: PointerEvent) => {
      const b = (e.currentTarget as Element).getBoundingClientRect();
      use(near((e.clientX - b.x) / b.width), near((e.clientY - b.y) / b.height));
    };
    return {
      onpointerdown: (e: PointerEvent) => {
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        onhold?.(true);
        go(e);
      },
      onpointerup: () => onhold?.(false),
      onpointercancel: () => onhold?.(false),
      onpointermove: (e: PointerEvent) => e.buttons && go(e),
    };
  }
  function say(el: HTMLInputElement) {
    let v = el.value.trim().replace(/^#?/, "#").toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(v)) v = `#${[...v.slice(1)].map((c) => c + c).join("")}`;
    if (/^#[0-9a-f]{6}$/.test(v)) onset(v);
    el.value = value.slice(1).toUpperCase();
  }
  const ready = ["#ff3b30", "#ff8a00", "#ffd60a", "#34c759", "#00c2ff", "#2f6bff", "#a259ff", "#ff5fa2", "#ffffff", "#0a0a0f"];
  const all = $derived([...new Set([...(made ? [made] : []), ...ready])].slice(0, 10));
  const step = (e: KeyboardEvent, use: (x: number, y: number) => void) => {
    const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    use((by[0] ?? 0) * (e.shiftKey ? 10 : 1), (by[1] ?? 0) * (e.shiftKey ? 10 : 1));
  };
</script>

<div class="tint" class:open>
  <div class="row">
    <button class="name" aria-expanded={open} onclick={() => ((open = !open), onopen?.(open))}><i style:background={value}></i><span data-word>{label}</span></button>
    <input aria-label="{label}, hex" spellcheck="false" maxlength="7" value={value.slice(1).toUpperCase()} onfocus={(e) => e.currentTarget.select()} onblur={(e) => say(e.currentTarget)} onkeydown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
  </div>
  {#if open}
    <div class="pick">
      {#if hint}<div><p>{hint}</p>{@render children?.()}</div>{/if}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="field" role="slider" tabindex="0" aria-label="{label}, strength and brightness" aria-valuenow={Math.round(mine[1] * 100)} aria-valuetext="{Math.round(mine[1] * 100)}% strong, {Math.round(mine[2] * 100)}% bright" style:--hue="hsl({mine[0]} 100% 50%)" {...drag((x, y) => put([mine[0], x, 1 - y]))} onkeydown={(e) => step(e, (x, y) => put([mine[0], near(mine[1] + x / 100), near(mine[2] + y / 100)]))}>
        <b style:left="{mine[1] * 100}%" style:top="{(1 - mine[2]) * 100}%" style:background={value}></b>
      </div>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="hue" role="slider" tabindex="0" aria-label="{label}, hue" aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round(mine[0])} {...drag((x) => put([Math.min(359, x * 360), mine[1], mine[2]]))} onkeydown={(e) => step(e, (x, y) => put([(mine[0] + x + y + 360) % 360, mine[1], mine[2]]))}>
        <b style:left="{(mine[0] / 360) * 100}%" style:background="hsl({mine[0]} 100% 50%)"></b>
      </div>
      <div class="ready">
        {#each all as c (c)}<button style:background={c} class:same={c === value} aria-label={c} onclick={() => (onhold?.(true), onset(c), onhold?.(false))}></button>{/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    height: 36px;
    border-radius: 8px;
  }
  .pick > div:first-child:has(p) {
    display: none;
  }
  p {
    color: var(--muted);
    text-wrap: pretty;
  }
  .name {
    flex: 1;
    display: flex;
    align-items: center;
    height: 100%;
    text-align: left;
    border-radius: 6px;
  }
  .name i {
    order: 1;
    width: 22px;
    height: 22px;
    margin-left: auto;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px #80808059, inset 0 1px #ffffff40;
  }
  input {
    width: 84px;
    height: 28px;
    letter-spacing: -0.03em;
    margin-left: 10px;
    padding: 0 8px;
    border: 0;
    border-radius: 7px;
    background: var(--soft);
    text-align: right;
    font: 400 12px var(--mono);
    color: var(--muted);
  }
  input:focus {
    color: var(--ink);
    outline: none;
  }
  .pick {
    padding: 8px 0 10px;
    display: grid;
    gap: 14px;
  }
  .field {
    position: relative;
    height: 132px;
    border-radius: 6px;
    background: linear-gradient(to top, #000, #0000), linear-gradient(to right, #fff, var(--hue));
    box-shadow: inset 0 0 0 1px #80808033;
    cursor: crosshair;
    touch-action: none;
  }
  .hue {
    position: relative;
    height: 14px;
    border-radius: 7px;
    background: linear-gradient(to right, red, #ff0, lime, cyan, blue, #f0f, red);
    cursor: ew-resize;
    touch-action: none;
  }
  .hue::before {
    content: "";
    position: absolute;
    inset: -8px 0;
  }
  b {
    position: absolute;
    width: 22px;
    height: 22px;
    margin: -11px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 0 0 0.5px #0b0e1a66, 0 2px 6px #0b0e1a59;
    pointer-events: none;
  }
  .hue b {
    top: 7px;
  }
  .ready {
    display: flex;
    justify-content: space-between;
  }
  .ready button {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px #80808059;
    transition: scale 0.35s var(--spring);
  }
  .ready button:hover {
    scale: 1.18;
  }
  .ready .same {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }
  @media (pointer: coarse) {
    .pick > div:first-child:has(p) {
      display: block;
    }
    .row {
      height: 48px;
      font-size: 14px;
    }
    input {
      font-size: 16px;
      width: 96px;
      height: 36px;
    }
    .ready button {
      width: 28px;
      height: 28px;
    }
  }
</style>
