<script lang="ts">
  // every setting of one effect. the page behind it hangs in the middle of that effect while you change them
  import { code, flavours, type Flavour } from "$lib/code";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Slider from "$lib/kit/Slider.svelte";
  import Tint from "$lib/kit/Tint.svelte";
  import { presets } from "$lib/presets";
  import { stage } from "$lib/stage.svelte";

  let tab = $state<"design" | "code">("design");
  let how = $state<Flavour>("html");
  const e = $derived(stage.e);
  const text = $derived(code(e, stage.opts, null, how));
  const list = $derived(Object.entries(e.fx.controls));
  const tints = $derived(list.filter(([, c]) => c.type === "color"));
  const bars = $derived(list.filter(([, c]) => c.type !== "color"));
  const looks = $derived([{ name: "Original", set: {} }, ...(presets[e.id] ?? [])]);
  const same = (set: Record<string, unknown>) => Object.entries({ ...e.fx.defaults, ...set, speed: stage.opts.speed }).every(([k, v]) => stage.opts[k] === v);
</script>

<aside data-themequake aria-label="Customize {e.name}">
  <header>
    <h2 class="serif">{e.name}</h2>
    <Button kind="bare" size="s" icon="undo" aria-label="Undo" disabled={!stage.past.length} onclick={() => stage.back(-1)} />
    <Button kind="bare" size="s" icon="dice" aria-label="Surprise me" onclick={() => stage.dice()} />
    <Button kind="bare" size="s" icon="close" aria-label="Close" onclick={() => stage.close()} />
  </header>
  <div class="tabs"><Seg wide label="Panel" items={[{ id: "design", name: "Design" }, { id: "code", name: "Code" }]} value={tab} onset={(v) => (tab = v)} /></div>
  <div class="body">
    {#if tab === "design"}
      <div class="looks" role="group" aria-label="Looks">
        {#each looks as l (l.name)}<Button size="s" on={same(l.set)} onclick={() => stage.look(l.set)}>{l.name}</Button>{/each}
      </div>
      <div class="set">
        {#each tints as [key, c] (e.id + key)}<Tint label={c.label} value={String(stage.opts[key])} made={String(c.value)} onset={(v) => stage.set(key, v)} />{/each}
      </div>
      <div class="set">
        {#each bars as [key, c] (e.id + key)}
          <Slider label={c.label} value={Number(stage.opts[key])} min={c.min ?? 0} max={c.max ?? 1} step={c.step ?? 0.01} made={Number(c.value)} onset={(v) => stage.set(key, v)} />
        {/each}
        <Slider label="Speed" value={Number(stage.opts.speed ?? 1)} min={0.25} max={3} step={0.05} made={1} onset={(v) => stage.set("speed", v)} />
      </div>
    {:else}
      <Seg wide label="Framework" items={flavours} value={how} onset={(v) => (how = v)} />
      <div class="code"><Code {text} /></div>
      <Copy {text} label="Copy code" kind="main" size="m" />
    {/if}
  </div>
  <footer>
    <Button kind="main" icon={stage.running ? "pause" : "play"} aria-label={stage.running ? "Hold it there" : "Play"} onclick={() => stage.toggle()} />
    <input type="range" aria-label="From day to night" min="0" max="1" step="0.001" value={stage.x} style:--p={stage.x} oninput={(ev) => stage.to(+ev.currentTarget.value)} />
  </footer>
</aside>

<style>
  aside {
    position: fixed;
    z-index: 2147483100;
    right: 16px;
    top: 16px;
    width: 316px;
    max-height: calc(100dvh - 32px);
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    background: var(--raised);
    box-shadow: var(--float);
    overflow: hidden;
    animation: in 0.42s var(--ease);
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateX(24px);
    }
  }
  header {
    display: flex;
    align-items: center;
    padding: 11px 9px 9px 18px;
  }
  h2 {
    flex: 1;
    font-size: 25px;
    line-height: 1.1;
  }
  .tabs {
    padding: 0 12px 12px;
  }
  .body {
    display: grid;
    align-content: start;
    gap: 18px;
    padding: 4px 18px 18px;
    overflow: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .body > :global(*) {
    min-width: 0;
  }
  .looks {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .set {
    display: grid;
    gap: 7px;
  }
  .code {
    padding: 14px;
    border-radius: 6px;
    background: var(--soft);
  }
  .code :global(pre) {
    font-size: 12px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  footer {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 18px 12px 12px;
    box-shadow: 0 -1px var(--line);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 28px;
    margin: 0;
    appearance: none;
    background: linear-gradient(90deg, #ffc02e, #ff6a3d 35%, #4b2f9e 75%, #17153a) center / 100% 6px no-repeat;
    border-radius: 8px;
    cursor: grab;
  }
  input:active {
    cursor: grabbing;
  }
  input::-webkit-slider-thumb {
    appearance: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 0.5px #3335, 0 3px 8px #3335;
  }
  input::-moz-range-thumb {
    width: 22px;
    height: 22px;
    border: 0;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 0.5px #0b0e1a33, 0 3px 8px #0b0e1a2e;
  }
  @media (max-width: 760px) {
    aside {
      top: auto;
      left: 10px;
      right: 10px;
      width: auto;
      bottom: calc(10px + env(safe-area-inset-bottom));
      max-height: min(54dvh, 460px);
      animation-name: rise;
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(40px);
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    aside {
      animation: none;
    }
  }
</style>
