<script lang="ts">
  import { onMount } from "svelte";
  import { code, flavours, type Flavour } from "$lib/code";
  import { effects, picks, sets, type SetId } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Bar from "$lib/site/Bar.svelte";
  import Film from "$lib/site/Film.svelte";
  import Frames from "$lib/site/Frames.svelte";
  import Index from "$lib/site/Index.svelte";
  import Panel from "$lib/site/Panel.svelte";
  import Tile from "$lib/site/Tile.svelte";
  import Wordmark from "$lib/site/Wordmark.svelte";
  import { stage } from "$lib/stage.svelte";

  onMount(() => {
    const end = stage.start();
    stage.read();
    return end;
  });
  let how = $state<Flavour>("html");
  let set = $state<SetId>("all");
  const shown = $derived(set === "all" ? picks : effects.filter((e) => e.set === set));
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

  const steps = [
    { name: "It reads your page", text: "Your headings, photos and buttons, just as they are on screen. There is nothing to mark up." },
    { name: "It takes the page apart", text: "With a hammer, a zip or a spider, drawn over the top in WebGL and starting from where you clicked." },
    { name: "It gives the page back", text: "The other theme was underneath all along. The drawing goes, and your real page is there to use." },
  ];
  const facts = [
    { n: String(effects.length), text: "effects, each one a file you can import by itself", tag: "In the folder" },
    { n: "0", text: "dependencies, and no build step", tag: "To install" },
    { n: "70 KB", text: "of physics, loaded only when an effect has something to break", tag: "Wasm" },
  ];
</script>

<svelte:head>
  <title>Themequake: theme switches that take your page apart</title>
  <meta name="description" content="{effects.length} light and dark theme switches that smash, burn, unzip and run off with the real page. Plain JavaScript and shaders, no dependencies." />
</svelte:head>
<svelte:window onkeydown={keys} />

<Bar />

<main>
  <div class="top">
    <h1 class="serif">Dark mode, but something happens to your page</h1>
    <p>Click any picture. It happens right here.</p>
    <div class="go">
      <Button kind="main" size="l" onclick={any}>Surprise me</Button>
      <Button size="l" href="#install">Get the code</Button>
    </div>
  </div>

  <section class="work" id="effects" aria-label="Effects">
    <div class="sets"><span>Filter</span><Seg label="Collections" items={[...sets]} value={set} onset={(v) => (set = v)} /></div>
    <ul class="grid">
      {#each shown as e, i (e.id)}<li><Tile {e} soon={i < 4} onset={(v) => (set = v)} /></li>{/each}
    </ul>
  </section>

  <Index />

  <Frames />

  <section class="how">
    <h2 class="serif">Every other theme switch fades. This one takes your real page apart to get to the other side.</h2>
    <ol>
      {#each steps as s, i}
        <li><span>{String(i + 1).padStart(2, "0")}.</span><h3>{s.name}</h3><p class="serif">{s.text}</p></li>
      {/each}
    </ol>
  </section>

  <section class="facts" aria-label="What is in it">
    <ul>
      {#each facts as f}
        <li><b class="serif">{f.n}</b><span>{f.text}</span><i>{f.tag}</i></li>
      {/each}
    </ul>
  </section>

  <section class="use" id="install">
    <div class="say">
      <h2 class="serif">It works with the theme button you already have</h2>
      <p>Put the folder in your site and point it at your button. People who ask for less motion just get the other theme.</p>
      <Button kind="main" size="l" icon="get" href="/themequake.zip" download>Download the library</Button>
    </div>
    <div class="box">
      <div class="bar"><Seg label="Framework" items={flavours} value={how} onset={(v) => (how = v)} /><Copy text={snippet} /></div>
      <Code text={snippet} />
      <div class="with"><span>With {stage.e.name}</span><Button size="s" kind="bare" icon="dice" onclick={swap}>Another one</Button></div>
    </div>
  </section>

  <section class="last">
    <h2 class="serif">Your page had it coming</h2>
    <button class="any" onclick={any}>
      <Film id="any" />
      <span class="serif">Surprise me</span>
    </button>
  </section>
</main>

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
    </nav>
  </div>
  <Wordmark />
</footer>

{#if stage.panel}<Panel />{/if}

<style>
  main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(112px, 22svh, 216px);
    padding: 0 var(--edge);
  }
  main :global(section) {
    scroll-margin-top: 88px;
  }
  .top {
    display: grid;
    justify-items: center;
    text-align: center;
    padding-top: clamp(136px, 23svh, 230px);
    margin-bottom: calc(clamp(64px, 11svh, 112px) - clamp(112px, 22svh, 216px));
  }
  h1,
  h2 {
    text-wrap: balance;
  }
  h1 {
    font-size: clamp(44px, 6.3vw, 108px);
    line-height: 0.98;
    max-width: 11.5em;
  }
  .top p {
    margin-top: 26px;
    font-size: 14px;
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 26px;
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
    gap: 64px 16px;
  }

  .how h2 {
    max-width: 17em;
    font-size: clamp(32px, 3.5vw, 58px);
    line-height: 1.08;
  }
  .how ol {
    margin: clamp(48px, 9svh, 88px) 0 0;
    padding: 0;
    list-style: none;
  }
  .how li {
    display: grid;
    grid-template-columns: 1fr 4fr 7fr;
    gap: 16px;
    padding: 18px 0 clamp(48px, 8svh, 80px);
    border-top: 1px solid var(--line);
  }
  .how li:last-child {
    padding-bottom: 0;
  }
  .how h3 {
    font: inherit;
  }
  .how li p {
    max-width: 24em;
    font-size: clamp(24px, 2.2vw, 36px);
    line-height: 1.18;
    letter-spacing: -0.025em;
    text-wrap: pretty;
  }

  .facts ul {
    display: grid;
    gap: 8px;
  }
  .facts li {
    display: grid;
    grid-template-columns: 5fr 5fr 2fr;
    align-items: center;
    gap: 16px;
    min-height: clamp(150px, 15vw, 232px);
    padding: 12px 24px;
    border-radius: 8px;
    background: var(--soft);
  }
  .facts b {
    font-size: clamp(80px, 11vw, 176px);
    line-height: 0.9;
    letter-spacing: -0.06em;
    white-space: nowrap;
    /* the figures sit high in their line */
    padding-top: 0.14em;
  }
  .facts span {
    max-width: 34em;
  }
  .facts i {
    font-style: normal;
    text-align: right;
    color: var(--muted);
  }

  .use {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 16px;
  }
  .use h2 {
    font-size: clamp(38px, 4.2vw, 68px);
    line-height: 1.02;
    max-width: 9.5em;
  }
  .say p {
    margin: 22px 0 28px;
    max-width: 42em;
    color: var(--muted);
    text-wrap: pretty;
  }
  .box {
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    background: var(--soft);
    padding: 12px;
  }
  .bar,
  .with {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .bar :global(.b) {
    background: var(--press);
  }
  .box :global(pre) {
    flex: 1;
    padding: 24px 12px;
    min-height: 300px;
  }
  .with {
    padding-left: 12px;
    color: var(--muted);
  }
  .with :global(.b:hover) {
    background: var(--press);
  }

  .last h2 {
    text-align: center;
    font-size: clamp(44px, 6.3vw, 108px);
    line-height: 1;
  }
  .any {
    position: relative;
    display: block;
    width: 100%;
    margin-top: clamp(40px, 7svh, 72px);
    aspect-ratio: 21 / 9;
    border-radius: 8px;
    background: var(--lamp);
    color: var(--on);
    overflow: hidden;
    transition: scale 0.4s var(--spring);
  }
  .any:active {
    scale: 0.99;
  }
  .any span {
    position: absolute;
    left: 14px;
    bottom: 14px;
    padding: 0.1em 0.32em 0.16em;
    border-radius: 6px;
    background: var(--lamp);
    font-size: clamp(30px, 4vw, 68px);
    line-height: 1;
    transition: scale 0.35s var(--spring);
    transform-origin: 0 100%;
  }
  .any:hover span {
    scale: 1.06;
  }

  footer {
    padding: clamp(96px, 18svh, 168px) var(--edge) 0;
    overflow: hidden;
  }
  .foot {
    display: grid;
    grid-template-columns: 6fr 3fr 3fr;
    gap: 40px 16px;
    margin-bottom: clamp(40px, 8svh, 88px);
    color: var(--muted);
  }
  .foot p {
    max-width: 36em;
  }
  .foot p a {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .foot nav {
    display: grid;
    justify-items: start;
    align-content: start;
  }
  .foot h3 {
    font: inherit;
    color: var(--ink);
    margin-bottom: 6px;
  }
  .foot nav a {
    padding: 4px 0;
    transition: color 0.14s;
  }
  .foot nav a:hover {
    color: var(--ink);
  }

  @media (max-width: 760px) {
    .grid,
    .use {
      grid-template-columns: minmax(0, 1fr);
    }
    .grid {
      row-gap: 48px;
    }
    .sets > span {
      display: none;
    }
    .how li {
      grid-template-columns: 34px 1fr;
      padding-bottom: 40px;
    }
    .how li p {
      grid-column: 1 / -1;
    }
    .facts li {
      grid-template-columns: 1fr auto;
      align-content: space-between;
      padding: 14px 16px 16px;
      min-height: 168px;
    }
    .facts b {
      grid-column: 1 / -1;
    }
    .facts span {
      max-width: 22em;
    }
    .facts i {
      align-self: end;
    }
    .any {
      aspect-ratio: 16 / 10;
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
