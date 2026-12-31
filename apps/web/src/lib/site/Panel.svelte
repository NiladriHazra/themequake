<script lang="ts">
  // every setting of the loaded effect. what you change shows on the whole page behind it
  import { code, flavours, type Flavour } from "$lib/code";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Pad from "$lib/kit/Pad.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Slider from "$lib/kit/Slider.svelte";
  import Tint from "$lib/kit/Tint.svelte";
  import { pageNames, type PageName } from "$lib/pages";
  import { presets } from "$lib/presets";
  import { stage } from "$lib/stage.svelte";

  let { page, onpage }: { page?: PageName; onpage?: (p: PageName) => void } = $props();
  let tab = $state<"design" | "code">("design");
  let how = $state<Flavour>("html");
  const e = $derived(stage.e);
  const text = $derived(code(e, stage.opts, stage.from, how));
  const list = $derived(Object.entries(e.fx.controls));
  const tints = $derived(list.filter(([, c]) => c.type === "color"));
  const bars = $derived(list.filter(([, c]) => c.type !== "color"));
  const looks = $derived([{ name: "Original", set: {} }, ...(presets[e.id] ?? [])]);
  const same = (set: Record<string, unknown>) => Object.entries({ ...e.fx.defaults, ...set, speed: stage.opts.speed }).every(([k, v]) => stage.opts[k] === v);
</script>

<aside class="panel" data-afterdark aria-label="Customize {e.name}">
  <header>
    <h2 class="show">{e.name}</h2>
    <Button size="s" kind="bare" icon="dice" aria-label="Surprise me" onclick={() => stage.dice()} />
      <Button kind="bare" size="s" icon="undo" aria-label="Undo" disabled={!stage.past.length} onclick={() => stage.back(-1)} />
    <Button kind="bare" size="s" icon="redo" aria-label="Redo" disabled={!stage.ahead.length} onclick={() => stage.back(1)} />
    <Button kind="bare" size="s" icon="close" aria-label="Close" onclick={() => (stage.panel = false)} />
  </header>
  <div class="tabs"><Seg wide label="Panel" items={[{ id: "design", name: "Design" }, { id: "code", name: "Code" }]} value={tab} onset={(v) => (tab = v)} /></div>
  <div class="body">
    {#if tab === "design"}
      <div class="looks" role="group" aria-label="Looks">
        {#each looks as l (l.name)}<Button size="s" on={same(l.set)} onclick={() => stage.look(l.set)}>{l.name}</Button>{/each}
      </div>
      <div class="tints">
        {#each tints as [key, c] (e.id + key)}<Tint label={c.label} value={String(stage.opts[key])} made={String(c.value)} onset={(v) => stage.set(key, v)} />{/each}
      </div>
      <div class="bars">
        {#each bars as [key, c] (e.id + key)}
          <Slider label={c.label} value={Number(stage.opts[key])} min={c.min ?? 0} max={c.max ?? 1} step={c.step ?? 0.01} made={Number(c.value)} onset={(v) => stage.set(key, v)} />
        {/each}
        <Slider label="Speed" value={Number(stage.opts.speed ?? 1)} min={0.25} max={3} step={0.05} made={1} onset={(v) => stage.set("speed", v)} />
      </div>
      <div class="spot">
        <div>
          <h3>Starts from</h3>
          <p>{stage.from ? "Where you put it" : "Your button"}</p>
          {#if stage.from}<Button size="s" onclick={() => stage.begin(null)}>Use the button</Button>{/if}
        </div>
        <Pad value={stage.from} onset={(v) => stage.begin(v)} />
      </div>
      {#if page && onpage}
        <div class="on">
          <h3>Try it on</h3>
          <div class="looks">{#each pageNames as p (p.id)}<Button size="s" on={p.id === page} onclick={() => onpage(p.id)}>{p.name}</Button>{/each}</div>
        </div>
      {/if}
    {:else}
      <Seg wide label="Framework" items={flavours} value={how} onset={(v) => (how = v)} />
      <div class="code"><Code {text} /></div>
      <Button href="/afterdark.zip" icon="get" download>Download the library</Button>
    {/if}
  </div>
  <footer><Copy {text} label="Copy code" kind="main" size="m" /></footer>
</aside>

<style>
  .panel {
    position: fixed;
    z-index: 2147483100;
    right: 16px;
    top: 16px;
    width: 324px;
    max-height: calc(100dvh - 32px);
    display: flex;
    flex-direction: column;
    border-radius: 22px;
    background: var(--raised);
    box-shadow: var(--float);
    overflow: hidden;
    animation: in 0.5s var(--spring);
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateX(28px) scale(0.98);
    }
  }
  header {
    display: flex;
    align-items: center;
    padding: 12px 10px 10px 18px;
  }
  h2 {
    flex: 1;
    font-size: 19px;
    line-height: 1.1;
  }
  .tabs {
    padding: 0 14px 12px;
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
  .tints {
    display: grid;
    gap: 6px;
  }
  .bars {
    display: grid;
    gap: 8px;
  }
  h3 {
    font-size: 14px;
    font-weight: 520;
    margin-bottom: 2px;
  }
  .on h3 {
    margin-bottom: 9px;
  }
  .spot {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .spot p {
    font-size: 13px;
    color: var(--muted);
    margin-bottom: 6px;
  }
  .code {
    padding: 14px;
    border-radius: 14px;
    background: var(--soft);
  }
  .code :global(pre) {
    font-size: 12px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  footer {
    display: grid;
    padding: 12px 14px 14px;
    box-shadow: 0 -1px var(--line);
  }
  @media (max-width: 760px) {
    .panel {
      top: auto;
      left: 10px;
      right: 10px;
      width: auto;
      bottom: calc(76px + env(safe-area-inset-bottom));
      max-height: min(52dvh, 460px);
      animation-name: rise;
    }
    footer {
      display: none;
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(40px);
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .panel {
      animation: none;
    }
  }
</style>
