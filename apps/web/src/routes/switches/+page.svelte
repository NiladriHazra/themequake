<script lang="ts">
  import { onMount } from "svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import { EARLY, listen } from "$lib/early";
  import { find } from "$lib/effects";
  import "$lib/resting";
  import Bar from "$lib/site/Bar.svelte";
  import Look from "$lib/site/Look.svelte";
  import Strip from "$lib/site/Strip.svelte";
  import { stage } from "$lib/stage.svelte";
  import { looks, smalls } from "$lib/switches";
  import { markup } from "$themequake/switches/made.js";
  import { css } from "$themequake/switches/style.js";

  // the quiet ones: all a second or less
  const quiet = ["hairline", "iris", "louvre", "dusk", "soft-focus"];
  let effect = $state("louvre");
  let ready = $state(false);
  onMount(() => {
    const end = stage.start();
    stage.load(effect);
    listen();
    import("$themequake/switches/index.js").then(() => (ready = true));
    return end;
  });
  // they stand in the page as it is sent, each with a picture of itself, and the library brings them to life where they are
  const say = { label: "Theme", light: "Light", dark: "Dark", system: "System" };
  const stand = (look: string, small = false) => markup(look, `stand-${look}-${small ? "s" : "l"}`, say, small).replace('value="light"', 'value="light" checked');
  const tag = (name: string, text: string) => `<${name}>${text}</${name}>`;
  const head = tag("style", css("class")) + tag("script", EARLY);
  const code = $derived(find(effect)!.code);
  const snippet = $derived(
    `<theme-switch look="lever"></theme-switch>\n\n<script type="module">\n  import { theme } from "/themequake/switches/index.js";\n  import ${code} from "/themequake/effects/${effect}.js";\n\n  theme.use(${code});\n</` + `script>`,
  );
</script>

<svelte:head>
  <title>Theme switches: Themequake</title>
  <meta name="description" content="Light and dark switches made like real objects: a chrome lever, liquid metal, a camera shutter, a lamp on a chain. One tag each, keyboard and screen reader ready." />
  {@html head}
</svelte:head>
<svelte:window onkeydown={(e) => e.key === "Escape" && stage.drop()} />

<Bar at="switches" />

<main>
  <div class="top">
    <h1 class="title">Switches worth pressing</h1>
    <p>One tag each. Press them, drag them, pull them.</p>
  </div>

  <ul class="grid">
    {#each looks as l, i (l.look)}<li><Look {l} {ready} load={i < 2 ? "high" : "low"} stand={stand(l.look)} /></li>{/each}
  </ul>

  <section>
    <div class="head">
      <h2 class="title">Small enough for a header</h2>
      <p>All but the Rocker, 34 to 40 pixels high. At this size each one is drawn again, simpler and bolder. Set <code>--switch-size</code> to what your page needs.</p>
    </div>
    <ul class="row">
      {#each smalls as l (l.look)}<li class:wide={l.look === "glass"}><Look {l} {ready} small stand={stand(l.look, true)} /></li>{/each}
    </ul>
  </section>

  <section>
    <div class="head">
      <h2 class="title">Give it an effect</h2>
      <p>Slide to one and press it. It plays on this page in about a second.</p>
    </div>
    <Strip ids={quiet} bind:at={effect} />
    <div class="box">
      <div class="file"><Icon name="file" size={16} /><span>index.html</span><Copy text={snippet} name="Copy the code" /></div>
      <Code text={snippet} />
    </div>
  </section>
</main>

<style>
  main {
    padding: 0 var(--edge) clamp(80px, 14svh, 140px);
    overflow-x: clip;
  }
  .top {
    padding: clamp(112px, 15svh, 150px) 0 clamp(28px, 5svh, 48px);
  }
  h1 {
    font-size: clamp(46px, 7vw, 112px);
    line-height: 0.98;
    text-wrap: balance;
  }
  .top p,
  .head p {
    margin-top: 20px;
    color: var(--muted);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 52px 16px;
  }
  .row {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    grid-auto-flow: dense;
    gap: 12px;
  }
  /* three words need the room, and it fills the last row */
  .wide {
    grid-column: span 2;
  }
  section {
    padding-top: clamp(96px, 18svh, 180px);
  }
  .head {
    margin-bottom: clamp(32px, 6svh, 56px);
  }
  h2 {
    font-size: clamp(38px, 5vw, 76px);
    line-height: 1.02;
  }
  .box {
    max-width: 820px;
    margin: 40px auto 0;
    border-radius: 8px;
    background: var(--soft);
  }
  .file {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 10px 0 20px;
    color: var(--muted);
  }
  .file span {
    flex: 1;
  }
  .box :global(pre) {
    padding: 14px 20px 20px 14px;
  }
  @media (max-width: 760px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 40px;
    }
    .row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
