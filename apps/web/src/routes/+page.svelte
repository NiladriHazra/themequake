<script lang="ts">
  import { onMount } from "svelte";
  import { code, flavours, type Flavour } from "$lib/code";
  import { effects, find } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Mark from "$lib/kit/Mark.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Strip from "$lib/kit/Strip.svelte";
  import Switch from "$lib/kit/Switch.svelte";
  import Dock from "$lib/site/Dock.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import Panel from "$lib/site/Panel.svelte";
  import { stage } from "$lib/stage.svelte";

  onMount(() => stage.start());

  let act = $state("symbiote");
  let how = $state<Flavour>("html");
  const snippet = $derived(code(stage.e, stage.opts, stage.from, how));
  function play(id: string, e: MouseEvent | PointerEvent) {
    if (stage.held) return stage.play();
    stage.load(id);
    stage.play(e.currentTarget as Element | null, e.clientX ? [e.clientX, e.clientY] : undefined);
  }
  function tune(id: string) {
    stage.load(id);
    stage.panel = true;
  }
</script>

<svelte:head>
  <title>Afterdark: theme switches that take your page apart</title>
  <meta name="description" content="Twelve light and dark theme switches that smash, unzip, drown and eat the real page. Plain JavaScript and shaders, no dependencies." />
</svelte:head>

<header>
  <a class="brand" href="/"><Mark size={28} />Afterdark</a>
  <nav>
    <Button kind="bare" href="#use">Install</Button>
    <Button kind="bare" href="/studio/{stage.id}">Studio</Button>
  </nav>
  <Switch />
</header>

<main>
  <Hero onact={(id) => (act = id)} />
  <div class="intro">
    <p>Twelve theme switches that wreck your real page on the way to the other side. Drag along any strip and this page goes with you.</p>
    <Button kind="main" size="l" icon="play" onclick={(e: MouseEvent) => play(act, e)}>Try {find(act)?.name} on this page</Button>
  </div>

  <ul class="wall">
    {#each effects as e (e.id)}
      <li>
        <button class="name show" onclick={(ev) => play(e.id, ev)}>{e.name}</button>
        <div class="strip"><Strip id={e.id} name={e.name} tall="100%" onpick={(ev) => play(e.id, ev)} /></div>
        <p>{e.line}</p>
        <Button size="s" icon="tune" onclick={() => tune(e.id)}>Customize</Button>
      </li>
    {/each}
  </ul>

  <section class="use" id="use">
    <div>
      <h2 class="show">Point it at the button you have</h2>
      <p>Drop the folder in your site. It reads your page as it is, so there is nothing to mark up. No dependencies, no build step.</p>
      <Button kind="main" size="l" icon="get" href="/afterdark.zip" download>Download the library</Button>
    </div>
    <div class="box">
      <div class="bar"><Seg label="Framework" items={flavours} value={how} onset={(v) => (how = v)} /><Copy text={snippet} /></div>
      <Code text={snippet} />
    </div>
  </section>
</main>

<footer>
  <div class="word show" aria-hidden="true">Afterdark</div>
  <p>Page capture started from <a href="https://github.com/SiddDevZ/theme-fx">theme-fx</a> by Sid. If someone asks for less motion, the theme just changes.</p>
</footer>

{#if stage.panel}<Panel />{/if}
<Dock />

<style>
  header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px var(--edge);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font: 750 20px var(--show);
    font-stretch: 112%;
    letter-spacing: -0.04em;
    margin-right: auto;
  }
  nav {
    display: flex;
  }
  .intro {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 40px;
    padding: 26px var(--edge) clamp(64px, 11svh, 120px);
  }
  .intro p,
  .use p {
    font-size: clamp(17px, 1.5vw, 22px);
    line-height: 1.42;
    letter-spacing: -0.02em;
    color: var(--muted);
    max-width: 34em;
    text-wrap: pretty;
  }
  .wall {
    padding: 0 var(--edge);
  }
  .wall li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    column-gap: 28px;
    align-items: center;
    padding: 16px 0;
    border-top: 1px solid var(--line);
  }
  .name {
    grid-column: 1;
    align-self: end;
    font-size: clamp(34px, 4.75vw, 92px);
    line-height: 0.98;
    letter-spacing: -0.06em;
    text-align: left;
    white-space: nowrap;
    transition: translate 0.5s var(--spring);
  }
  .wall p {
    grid-column: 1;
    grid-row: 2;
    align-self: start;
    margin-top: 10px;
    color: var(--muted);
    max-width: 40em;
  }
  .strip {
    grid-column: 2;
    grid-row: 1 / 3;
    height: clamp(120px, 11.5vw, 210px);
  }
  .wall :global(.b) {
    grid-column: 3;
    grid-row: 1 / 3;
  }
  @media (hover: hover) {
    li:hover .name {
      translate: 0.14em;
    }
  }
  .use {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 28px clamp(28px, 5vw, 90px);
    align-items: start;
    padding: clamp(80px, 14svh, 160px) var(--edge);
    border-top: 1px solid var(--line);
  }
  h2 {
    font-size: clamp(38px, 5vw, 92px);
    line-height: 0.94;
    letter-spacing: -0.058em;
    text-wrap: balance;
  }
  .use p {
    margin: 24px 0 28px;
  }
  .box {
    border-radius: 22px;
    background: var(--soft);
    padding: 14px;
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .box :global(.seg),
  .bar :global(.b) {
    background: var(--press);
  }
  .box :global(pre) {
    padding: 22px 10px 12px;
    min-height: 296px;
  }
  footer {
    overflow: hidden;
    padding: 0 var(--edge) 104px;
    color: var(--muted);
  }
  .word {
    font-size: 18.1vw;
    line-height: 0.84;
    letter-spacing: -0.07em;
    margin-left: -0.05em;
    padding-bottom: 0.1em;
    color: var(--ink);
    white-space: nowrap;
  }
  footer a {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  @media (max-width: 760px) {
    nav {
      display: none;
    }
    .intro {
      flex-direction: column;
      align-items: flex-start;
      gap: 24px;
    }
    .wall li {
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-rows: none;
      row-gap: 12px;
      padding: 18px 0 22px;
    }
    .name {
      font-size: clamp(28px, 8.4vw, 56px);
    }
    .strip,
    .wall p {
      grid-column: 1 / -1;
      grid-row: auto;
      margin: 0;
    }
    .strip {
      height: 112px;
    }
    .wall :global(.b) {
      grid-column: 2;
      grid-row: 1;
    }
    .use {
      grid-template-columns: minmax(0, 1fr);
    }
    footer {
      padding-bottom: 92px;
    }
  }
</style>
