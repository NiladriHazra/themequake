<script lang="ts">
  import { onMount } from "svelte";
  import { code, flavours, type Flavour } from "$lib/code";
  import { effects, find } from "$lib/effects";
  import { lights } from "$lib/lights.svelte";
  import Code from "$lib/ui/Code.svelte";
  import Copy from "$lib/ui/Copy.svelte";
  import Mark from "$lib/ui/Mark.svelte";
  import Rocker from "$lib/ui/Rocker.svelte";
  import Wall from "$lib/ui/Wall.svelte";

  onMount(() => lights.start());

  let how = $state<Flavour>("html");
  const now = $derived(find(lights.loaded) ?? effects[0]!);
  const snippet = $derived(code(now, {}, null, how));
  function hit(id: string) {
    lights.load(id);
    lights.play(undefined, document.querySelector(".hero [data-switch]") ?? undefined);
  }
</script>

<svelte:head>
  <title>Afterdark: theme switches that take your page apart</title>
  <meta name="description" content="Twelve light and dark theme switches that smash, unzip, drown and eat the real page. Plain JavaScript and shaders, no dependencies." />
</svelte:head>

<header>
  <a class="brand" href="/"><Mark />Afterdark</a>
  <nav>
    <a href="#effects">Effects</a>
    <a href="/studio/{now.id}">Studio</a>
    <a href="#use">Use it</a>
  </nav>
  <button class="small" data-switch aria-label="Switch between light and dark"><i></i></button>
</header>

<main>
  <section class="hero">
    <div class="say">
      <h1>Lights out, properly.</h1>
      <p>Theme switches that take your actual page apart. Your words, your pictures, your buttons. Go on, hit it.</p>
    </div>
    <div class="switch"><Rocker /></div>
    <div class="load">
      <h2>Wired to</h2>
      <ul>
        {#each effects as e (e.id)}
          <li><button class:on={e.id === lights.loaded} aria-pressed={e.id === lights.loaded} onclick={() => hit(e.id)}>{e.name}</button></li>
        {/each}
      </ul>
    </div>
  </section>

  <section class="effects" id="effects">
    <div class="head">
      <h2>Twelve ways to end the day</h2>
      <p>Hover to run one, click to turn it round.</p>
    </div>
    <Wall />
  </section>

  <section class="use" id="use">
    <div class="head">
      <h2>One button, one line</h2>
      <p>Put the folder in your site and point it at the button you already have. It reads your page as it is, so there is nothing to mark up. Click again halfway and it runs backwards.</p>
      <div class="get">
        <a class="pill" href="/afterdark.zip" download>Download the library</a>
        <a class="pill quiet" href="/studio/{now.id}">Customize {now.name}</a>
      </div>
    </div>
    <div class="box">
      <div class="tabs" role="group" aria-label="Framework">
        {#each flavours as f (f.id)}
          <button class:on={how === f.id} aria-pressed={how === f.id} onclick={() => (how = f.id)}>{f.name}</button>
        {/each}
        <span><Copy text={snippet} /></span>
      </div>
      <Code text={snippet} />
    </div>
  </section>
</main>

<footer>
  <p>Started from <a href="https://github.com/SiddDevZ/theme-fx">theme-fx</a> by Sid, whose page capture lives on in here.</p>
  <p>If someone asks for less motion, the theme just changes.</p>
</footer>

<style>
  header {
    display: flex;
    align-items: center;
    gap: 30px;
    height: 76px;
    padding: 0 var(--edge);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
    font-size: 19px;
    font-weight: 650;
    letter-spacing: -0.035em;
    margin-right: auto;
  }
  nav {
    display: flex;
    gap: 26px;
    font-weight: 500;
  }
  nav a {
    padding: 10px 0;
    color: var(--muted);
    transition: color 0.15s;
  }
  nav a:hover {
    color: var(--ink);
  }
  .small {
    width: 50px;
    height: 30px;
    border-radius: 15px;
    padding: 4px;
    background: var(--ink);
  }
  .small i {
    display: block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--ground);
  }
  :global(.dark) .small i {
    margin-left: 20px;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: 1fr auto;
    column-gap: 4vw;
    min-height: min(calc(100svh - 76px), 940px);
    padding: 0 var(--edge) 34px;
  }
  .say {
    align-self: center;
  }
  h1 {
    font-size: clamp(62px, 13.1vw, 236px);
    line-height: 0.86;
    letter-spacing: -0.06em;
    margin-left: -0.05em;
    padding-bottom: 0.1em;
    text-wrap: wrap;
  }
  .say p {
    font-size: clamp(17px, 1.6vw, 23px);
    line-height: 1.4;
    letter-spacing: -0.022em;
    color: var(--muted);
    max-width: 31em;
    margin-top: 26px;
    text-wrap: pretty;
  }
  .switch {
    align-self: center;
    --size: clamp(220px, min(25vw, 44svh), 400px);
    padding: 12px 1.4vw 40px 0;
  }
  .load {
    grid-column: 1 / -1;
    display: flex;
    align-items: baseline;
    gap: 22px;
    border-top: 1px solid var(--line);
    padding-top: 16px;
  }
  .load h2 {
    font-size: 15px;
    font-weight: 500;
    color: var(--muted);
    white-space: nowrap;
  }
  .load ul {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 14px;
  }
  .load button {
    padding: 7px 0;
    font-weight: 550;
    color: var(--muted);
    transition: color 0.15s;
  }
  .load button:hover {
    color: var(--ink);
  }
  .load .on {
    color: var(--ink);
    box-shadow: inset 0 -2px var(--lit);
  }

  .effects {
    padding: 118px var(--edge) 0;
  }
  .head h2 {
    font-size: clamp(38px, 5vw, 76px);
    line-height: 1;
    letter-spacing: -0.055em;
  }
  .head p {
    color: var(--muted);
    font-size: 17px;
    letter-spacing: -0.018em;
    max-width: 42ch;
    text-wrap: pretty;
  }
  .effects .head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 20px 40px;
    margin-bottom: 40px;
  }

  .use {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 40px 5vw;
    align-items: start;
    padding: 150px var(--edge) 130px;
  }
  .use .head p {
    margin-top: 22px;
  }
  .get {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 30px;
  }
  .box {
    background: var(--raised);
    border-radius: 22px;
    padding: 14px 14px 26px 26px;
    min-width: 0;
  }
  .box :global(pre) {
    margin-top: 16px;
  }
  .tabs {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .tabs > button {
    padding: 10px 0;
    font-weight: 550;
    color: var(--muted);
  }
  .tabs > .on {
    color: var(--ink);
  }
  .tabs span {
    margin-left: auto;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px 40px;
    padding: 24px var(--edge) 36px;
    border-top: 1px solid var(--line);
    color: var(--muted);
  }
  footer a {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  @media (max-width: 900px) {
    .use {
      grid-template-columns: minmax(0, 1fr);
      padding-block: 100px 90px;
    }
  }
  @media (max-width: 760px) {
    header {
      height: 66px;
      gap: 18px;
    }
    nav {
      gap: 18px;
    }
    nav a:first-child {
      display: none;
    }
    .hero {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto;
      min-height: 0;
      padding-bottom: 24px;
    }
    .say {
      padding-top: 26px;
    }
    h1 {
      font-size: 24.5vw;
      line-height: 0.84;
    }
    .say p {
      margin-top: 20px;
    }
    .switch {
      justify-self: center;
      --size: 216px;
      padding: 34px 0 52px;
    }
    .load {
      display: block;
    }
    .load ul {
      justify-content: start;
      gap: 0 20px;
      margin-top: 4px;
    }
    .load button {
      padding: 11px 0;
    }
    .effects {
      padding-top: 80px;
    }
    .effects .head {
      display: block;
      margin-bottom: 28px;
    }
    .effects .head p {
      margin-top: 12px;
    }
    .box {
      padding: 10px 10px 20px 18px;
      border-radius: 18px;
    }
  }
</style>
