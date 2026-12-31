<script lang="ts">
  import { onMount } from "svelte";
  import { stopWhen } from "$lib/alive";
  import { code, flavours, type Flavour } from "$lib/code";
  import { effects, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Logo from "$lib/kit/Logo.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Switch from "$lib/kit/Switch.svelte";
  import Panel from "$lib/site/Panel.svelte";
  import Tile from "$lib/site/Tile.svelte";
  import { stage } from "$lib/stage.svelte";

  onMount(() => {
    const end = stage.start();
    stage.read();
    stopWhen(() => stage.running || stage.held);
    return end;
  });
  let how = $state<Flavour>("html");
  let set = $state<SetId>("all");
  const shown = $derived(set === "all" ? effects : effects.filter((e) => e.set === set));
  function any(ev: MouseEvent) {
    const rest = effects.filter((e) => e.id !== stage.id);
    stage.show(rest[Math.floor(Math.random() * rest.length)]!.id, ev);
  }
  const snippet = $derived(code(stage.e, stage.opts, null, how));
  function keys(e: KeyboardEvent) {
    const el = e.target as HTMLElement;
    if (e.key === "Escape") return stage.panel ? stage.close() : stage.drop();
    if (!stage.panel || el.closest("input, textarea")) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") (e.preventDefault(), stage.back(e.shiftKey ? 1 : -1));
    else if (e.key === " " && !el.closest("button, a, [role=slider]")) (e.preventDefault(), stage.toggle());
  }
</script>

<svelte:head>
  <title>Themequake: theme switches that take your page apart</title>
  <meta name="description" content="{effects.length} light and dark theme switches that smash, burn, unzip and run off with the real page. Plain JavaScript and shaders, no dependencies." />
</svelte:head>
<svelte:window onkeydown={keys} />

<header>
  <nav aria-label="Main">
    <a class="brand" href="/"><Logo size={20} />Themequake</a>
    <a class="link" href="#use">Install</a>
    <Switch />
  </nav>
</header>

<main>
  <div class="top">
    <h1 class="serif">Dark mode, but something happens to your page</h1>
    <p>Click any picture. It happens right here.</p>
  </div>

  <div class="sets"><span>Filter</span><Seg label="Collections" items={[...sets]} value={set} onset={(v) => (set = v)} /></div>

  <ul class="grid">
    {#each shown as e, i (e.id)}<li><Tile {e} soon={i < 4} /></li>{/each}
    {#if set === "all"}
      <li>
        <button class="any" onclick={any}>
          <span class="serif">Surprise me</span>
          {#each ["sentinel", "liquid-glass", "blind", "symbiote", "fetch"] as id, i (id)}<img src="/stills/{id}.webp" alt="" width="1040" height="585" loading="lazy" style:--i={i - 2} />{/each}
        </button>
      </li>
    {/if}
  </ul>

  <section class="use" id="use">
    <div>
      <h2 class="serif">It works with the theme button you already have</h2>
      <p>Put the folder in your site and point it at your button. It reads the page as it is, so there is nothing to mark up.</p>
      <Button kind="main" size="l" icon="get" href="/themequake.zip" download>Download the library</Button>
    </div>
    <div class="box">
      <div class="bar"><Seg label="Framework" items={flavours} value={how} onset={(v) => (how = v)} /><Copy text={snippet} /></div>
      <Code text={snippet} />
    </div>
  </section>
</main>

<footer>
  <p>Page capture started from <a href="https://github.com/SiddDevZ/theme-fx">theme-fx</a> by Sid.</p>
  <p>If someone asks for less motion, the theme just changes.</p>
</footer>

{#if stage.panel}<Panel />{/if}

<style>
  header {
    position: fixed;
    z-index: 10;
    top: var(--edge);
    left: var(--edge);
  }
  nav {
    display: flex;
    align-items: center;
    padding: 4px;
    border-radius: 8px;
    background: var(--bar);
    backdrop-filter: blur(40px) saturate(1.4);
  }
  .brand,
  .link {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 40px;
    padding: 0 16px 0 12px;
    border-radius: 6px;
    transition: background-color 0.15s;
  }
  .link {
    padding: 0 16px;
  }
  .brand:hover,
  .link:hover {
    background: var(--bar);
  }
  main,
  footer {
    padding: 0 var(--edge);
  }
  .top {
    display: grid;
    justify-items: center;
    text-align: center;
    padding: clamp(128px, 21svh, 200px) 0 clamp(56px, 11svh, 104px);
  }
  h1,
  h2 {
    text-wrap: balance;
  }
  h1 {
    font-size: clamp(42px, 5.1vw, 84px);
    line-height: 1.02;
    max-width: 13.5em;
  }
  .top p {
    margin-top: 24px;
    font-size: 14px;
  }
  .sets {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 calc(var(--edge) * -1) 16px;
    padding: 0 var(--edge);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .sets > span {
    color: var(--muted);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 52px 16px;
  }
  .any {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 8px;
    background: var(--lamp);
    color: var(--on);
    overflow: hidden;
  }
  .any span {
    position: absolute;
    inset: 9% 0 auto;
    font-size: clamp(38px, 5vw, 84px);
    line-height: 1;
  }
  .any img {
    position: absolute;
    left: 31%;
    bottom: -4%;
    width: 38%;
    height: auto;
    border-radius: 6px;
    transform-origin: 50% 190%;
    rotate: calc(var(--i) * 11deg);
    box-shadow: 0 8px 24px -6px #2b2c2466;
    transition: rotate 0.6s var(--spring), translate 0.6s var(--spring);
  }
  .any:hover img {
    rotate: calc(var(--i) * 15deg);
    translate: 0 -9%;
  }
  .use {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 16px;
    padding: clamp(112px, 20svh, 200px) 0 clamp(80px, 14svh, 140px);
  }
  .use > div {
    min-width: 0;
  }
  h2 {
    font-size: clamp(34px, 3.7vw, 60px);
    line-height: 1.04;
    max-width: 10em;
  }
  .use p {
    margin: 20px 0 26px;
    max-width: 44em;
    color: var(--muted);
  }
  .box {
    border-radius: 8px;
    background: var(--soft);
    padding: 12px;
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .bar :global(.b) {
    background: var(--press);
  }
  .box :global(pre) {
    padding: 20px 10px 10px;
    min-height: 280px;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px 24px;
    padding-bottom: 24px;
    color: var(--muted);
  }
  footer a {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  @media (max-width: 760px) {
    .grid,
    .use {
      grid-template-columns: minmax(0, 1fr);
    }
    .grid {
      row-gap: 40px;
    }
    .sets > span {
      display: none;
    }
  }
</style>
