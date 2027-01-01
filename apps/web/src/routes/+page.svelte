<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { calm } from "$themequake/core/page.js";
  import { code, flavours, type Flavour } from "$lib/code";
  import { effects, picks, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Bar from "$lib/site/Bar.svelte";
  import Film from "$lib/site/Film.svelte";
  import Frames from "$lib/site/Frames.svelte";
  import Hero from "$lib/site/Hero.svelte";
  import How from "$lib/site/How.svelte";
  import Panel from "$lib/site/Panel.svelte";
  import Pile from "$lib/site/Pile.svelte";
  import Shelf from "$lib/site/Shelf.svelte";
  import Tile from "$lib/site/Tile.svelte";
  import Wordmark from "$lib/site/Wordmark.svelte";
  import { source } from "$lib/repo";
  import { stage } from "$lib/stage.svelte";

  onMount(() => {
    const end = stage.start();
    stage.read();
    return end;
  });
  let how = $state<Flavour>("html");
  let set = $state<SetId>(sets.find((s) => s.id !== "all")!.id);
  function file(to: SetId) {
    set = to;
    document.getElementById("all")?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
  }
  const other = () => {
    const rest = effects.filter((e) => e.id !== stage.id);
    return rest[Math.floor(Math.random() * rest.length)]!.id;
  };
  const any = (ev: MouseEvent) => stage.show(other(), ev);
  const swap = () => !stage.running && !stage.panel && stage.load(other());
  const snippet = $derived(code(stage.e, stage.opts, null, how));
  function keys(e: KeyboardEvent) {
    const el = e.target as HTMLElement;
    if (e.key === "Escape") return stage.panel ? stage.close() : stage.drop();
    if (!stage.panel || el.closest("input, textarea")) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") (e.preventDefault(), stage.back(e.shiftKey ? 1 : -1));
    else if (e.key === " " && !el.closest("button, a, [role=slider]")) (e.preventDefault(), stage.toggle());
  }

  const facts = [
    { n: String(effects.length), text: "effects, each one a file you can import by itself", tag: "In the folder", cut: "spider", paint: "#e6ff9c" },
    { n: "0", text: "dependencies, and no build step", tag: "To install", cut: "leap", paint: "#ff9ecb" },
    { n: "70 KB", text: "of physics, loaded only when an effect has something to break", tag: "Wasm", cut: "kettlebell", paint: "#6fd3ff" },
  ];
</script>

<svelte:head>
  <title>Themequake: theme switches that take your page apart</title>
  <meta property="og:title" content="Themequake" />
  <meta property="og:description" content="Dark mode, but something happens to your page" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{page.url.origin}/" />
  <meta property="og:image" content="{page.url.origin}/page/share.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="description" content="{effects.length} light and dark theme switches that smash, burn, unzip and run off with the real page. Plain JavaScript and shaders, no dependencies." />
</svelte:head>
<svelte:window onkeydown={keys} />

<Bar />

<main>
  <Hero {any} />

  <section class="work" id="effects" aria-label="Effects">
    <ul class="grid">
      {#each picks as e, i (e.id)}<li><Tile {e} soon={i < 2} onset={file} /></li>{/each}
    </ul>
  </section>

  <div class="wide"><Shelf {set} onset={(v) => (set = v)} /></div>

  <Frames />

  <How />

  <section class="facts" aria-label="What is in it">
    <ul>
      {#each facts as f}
        <li style:background={f.paint}><b class="serif">{f.n}</b><img class={f.cut} src="/cuts/{f.cut}.webp" alt="" loading="lazy" /><span class="serif">{f.text}</span><i>{f.tag}</i></li>
      {/each}
    </ul>
  </section>

  <section class="use" id="install">
    <div class="say">
      <h2 class="serif">Keep the button. Change what it does</h2>
      <div>
        <p>Put the folder in your site and point it at the theme button you already have. People who ask for less motion just get the other theme.</p>
        <Button kind="main" size="l" icon="get" href="/themequake.zip" download>Download the library</Button>
      </div>
    </div>
    <div class="scene">
      {#key stage.id}<Film id={stage.id} at={stage.e.best * stage.e.fx.seconds} />{/key}
      <div class="box">
        <div class="bar"><Seg label="Framework" items={flavours} value={how} onset={(v) => (how = v)} /><Copy text={snippet} /></div>
        <Code text={snippet} />
        <div class="with"><span>With {stage.e.name}</span><Button size="s" kind="bare" icon="dice" onclick={swap}>Another one</Button></div>
      </div>
    </div>
  </section>
</main>

<div class="end"><Pile list={picks} {any} /></div>

<footer>
  <div class="foot">
    <p>Page capture started from <a href="https://github.com/SiddDevZ/theme-fx">theme-fx</a> by Sid. The 3D models are by other people too: <a href="/themequake/cast/CREDITS.md">who made what</a>.</p>
    <nav aria-label="On this page">
      <h3>Look</h3>
      <a href="#effects">Effects</a>
      <a href="#all">All {effects.length}</a>
      <a href="#frames">Frame by frame</a>
    </nav>
    <nav aria-label="Library">
      <h3>Use</h3>
      <a href="#install">Install</a>
      <a href="/themequake.zip" download>Download</a>
      <a href="/themequake/README.md">Read the docs</a>
      <a href={source} target="_blank" rel="noreferrer">Code on GitHub</a>
    </nav>
  </div>
  <Wordmark />
</footer>

{#if stage.panel}<Panel />{/if}

<style>
  main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(104px, 20svh, 200px);
    padding: 0 var(--edge);
  }
  main :global(section) {
    scroll-margin-top: 80px;
  }
  .work {
    margin-top: calc(var(--edge) - clamp(104px, 20svh, 200px));
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 64px 16px;
  }
  .wide {
    margin: 0 calc(var(--edge) * -1);
  }
  .wide :global(section) {
    scroll-margin-top: 0;
  }

  .facts ul {
    display: grid;
    gap: 8px;
  }
  .facts li {
    position: relative;
    display: grid;
    grid-template-columns: 7fr 4fr 2fr;
    align-items: center;
    gap: 16px;
    min-height: clamp(150px, 23vw, 380px);
    padding: 12px 28px;
    border-radius: 12px;
    color: #16160f;
  }
  .facts b {
    font-size: clamp(104px, 16.5vw, 320px);
    line-height: 0.8;
    letter-spacing: -0.07em;
    white-space: nowrap;
    /* the figures sit high in their line */
    padding-top: 0.13em;
  }
  .facts img {
    position: absolute;
    filter: drop-shadow(0 14px 12px #0003);
    transition: transform 0.6s var(--spring);
  }
  /* each one has something to do with its number */
  .facts .spider {
    left: 18.5vw;
    bottom: 1.2vw;
    width: 19vw;
  }
  .facts .leap {
    left: 9.4vw;
    top: 3vw;
    width: 19vw;
  }
  .facts .kettlebell {
    left: 39vw;
    bottom: 1.4vw;
    width: 10.5vw;
    transform-origin: 50% 100%;
  }
  .facts li:hover .spider {
    transform: translateY(-1.6vw);
  }
  .facts li:hover .leap {
    transform: translate(4vw, -1vw) rotate(-5deg);
  }
  .facts li:hover .kettlebell {
    transform: rotate(9deg);
  }
  .facts span {
    max-width: 15em;
    font-size: clamp(20px, 2.1vw, 36px);
    line-height: 1.1;
    text-wrap: pretty;
  }
  .facts i {
    font-style: normal;
    text-align: right;
  }

  .use h2 {
    font-size: clamp(46px, 8vw, 136px);
    line-height: 0.9;
    letter-spacing: -0.05em;
    max-width: 7.6em;
    text-wrap: balance;
  }
  .say {
    display: grid;
    grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
    align-items: end;
    gap: 24px 16px;
  }
  .say p {
    margin-bottom: 20px;
    max-width: 42em;
    color: var(--muted);
    text-wrap: pretty;
  }
  .scene {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
    min-height: min(88svh, 62vw);
    margin-top: clamp(36px, 7svh, 64px);
    padding: clamp(20px, 6vw, 96px) 16px;
    border-radius: 12px;
    background: var(--soft);
    overflow: hidden;
  }
  .box {
    position: relative;
    display: flex;
    flex-direction: column;
    width: min(680px, 100%);
    border-radius: 12px;
    background: var(--raised);
    box-shadow: var(--float);
    padding: 12px;
  }
  .bar,
  .with {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .box :global(pre) {
    padding: 24px 12px;
    min-height: 290px;
  }
  .with {
    padding-left: 12px;
    color: var(--muted);
  }

  .end {
    margin-top: clamp(104px, 20svh, 200px);
  }
  footer {
    padding: clamp(40px, 7svh, 72px) var(--edge) 0;
    background: #e6ff9c;
    color: #2b2c24;
    overflow: hidden;
  }
  .foot {
    display: grid;
    grid-template-columns: 6fr 3fr 3fr;
    gap: 40px 16px;
    margin-bottom: clamp(56px, 16svh, 176px);
  }
  .foot p {
    max-width: 36em;
  }
  .foot a {
    text-decoration: underline;
    text-decoration-color: transparent;
    text-underline-offset: 3px;
    transition: text-decoration-color 0.14s;
  }
  .foot p a,
  .foot a:hover {
    text-decoration-color: currentColor;
  }
  .foot nav {
    display: grid;
    justify-items: start;
    align-content: start;
  }
  .foot h3 {
    font: inherit;
    margin-bottom: 6px;
    opacity: 0.66;
  }
  .foot nav a {
    padding: 4px 0;
  }
  footer :global(:focus-visible) {
    outline-color: #2b2c24;
  }

  @media (max-width: 760px) {
    .grid,
    .say {
      grid-template-columns: minmax(0, 1fr);
    }
    .grid {
      row-gap: 48px;
    }
    .facts li {
      grid-template-columns: 1fr auto;
      align-content: space-between;
      padding: 14px 16px 16px;
      min-height: 210px;
    }
    .facts b {
      grid-column: 1 / -1;
      font-size: 27vw;
    }
    .facts span {
      max-width: 11em;
    }
    .facts .spider {
      left: 40vw;
      bottom: auto;
      top: 5vw;
      width: 44vw;
    }
    .facts .leap {
      left: 17vw;
      top: 4vw;
      width: 42vw;
    }
    .facts .kettlebell {
      left: auto;
      right: 3vw;
      bottom: auto;
      top: -3vw;
      width: 23vw;
    }
    .facts i {
      align-self: end;
    }
    .foot {
      grid-template-columns: 1fr 1fr;
    }
    .foot p {
      grid-column: 1 / -1;
    }
    .foot nav a {
      padding: 10px 0;
    }
  }
</style>
