<script lang="ts">
  import { onMount } from "svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Bar from "$lib/site/Bar.svelte";
  import Look from "$lib/site/Look.svelte";
  import { looks } from "$lib/switches";

  // the quiet ones: all a second or less
  const quiet = [
    ["none", "None"], ["tone", "Tone"], ["hairline", "Hairline"], ["iris", "Iris"], ["sheet", "Sheet"], ["split", "Split"], ["read-through", "Read Through"],
    ["dusk", "Dusk"], ["soft-focus", "Soft Focus"], ["pixel-settle", "Pixel Settle"], ["louvre", "Louvre"], ["flip-card", "Flip Card"],
  ] as const;
  const files = import.meta.glob<{ default: unknown }>("$themequake/effects/*.js");
  let effect = $state("none");
  let ready = $state(false);
  let lib: typeof import("$themequake/switches/index.js") | null = null;
  async function pick(id: string) {
    effect = id;
    if (id === "none") return lib?.theme.use(null);
    const found = Object.entries(files).find(([k]) => k.endsWith(`/${id}.js`))!;
    const made = await found[1]();
    if (effect === id) lib?.theme.use(made.default);
  }
  onMount(() => {
    import("$themequake/switches/index.js").then((l) => ((lib = l), (ready = true)));
    return () => lib?.theme.use(null);
  });
  const camel = $derived(effect.replace(/-(\w)/g, (_, c) => c.toUpperCase()));
  const snippet = $derived(
    `<theme-switch look="button" key="d"></theme-switch>\n\n<script type="module">\n  import { theme } from "/themequake/switches/index.js";\n${effect === "none" ? "" : `  import ${camel} from "/themequake/effects/${effect}.js";\n\n  theme.use(${camel});\n`}</` + `script>`,
  );
</script>

<svelte:head>
  <title>Theme switches: Themequake</title>
  <meta name="description" content="Eight light and dark switches for real products. Keyboard and screen reader ready, they remember the choice and follow the device." />
</svelte:head>

<Bar at="switches">{#if ready}<theme-switch look="button" key="d" style="--switch-size: 40px"></theme-switch>{/if}</Bar>

<main>
  <div class="top">
    <h1 class="title">Eight switches you can ship today</h1>
    <p>Press any of them, or the D key. They all stay in step.</p>
  </div>

  <ul class="grid">
    {#each looks as l (l.look)}<li class={l.look}><Look {l} {ready} /></li>{/each}
  </ul>

  <section>
    <div>
      <h2 class="title">Add a quiet effect, or don't</h2>
      <p>Without one, the theme changes at once. With one, it takes a second at most.</p>
      <fieldset>
        <legend>Effect</legend>
        {#each quiet as [id, name] (id)}
          <label><input type="radio" name="effect" value={id} checked={effect === id} onchange={() => pick(id)} /><span>{name}</span></label>
        {/each}
      </fieldset>
      {#if ready}<div class="try"><theme-switch look="slide" style="--switch-size: 40px"></theme-switch><span>Try it here</span></div>{/if}
    </div>
    <div class="box">
      <div class="file"><Icon name="file" size={16} /><span>index.html</span><Copy text={snippet} name="Copy the code" /></div>
      <Code text={snippet} />
    </div>
  </section>
</main>

<style>
  main {
    padding: 0 var(--edge) clamp(80px, 14svh, 140px);
  }
  .top {
    padding: clamp(128px, 20svh, 190px) 0 clamp(40px, 8svh, 80px);
  }
  h1 {
    font-size: clamp(42px, 5.6vw, 84px);
    line-height: 1;
    max-width: 10em;
    text-wrap: balance;
  }
  .top p {
    margin-top: 22px;
    color: var(--muted);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 40px 20px;
  }
  li {
    grid-column: span 4;
    min-width: 0;
  }
  .slide,
  .sky {
    grid-column: span 6;
  }
  .button,
  .eclipse {
    grid-column: span 6;
  }
  .cards {
    grid-column: span 12;
  }
  section p,
  legend,
  .try {
    color: var(--muted);
  }
  section {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 16px;
    padding-top: clamp(96px, 18svh, 180px);
  }
  section h2 {
    font-size: clamp(38px, 4.2vw, 60px);
    line-height: 1.04;
    max-width: 10em;
    text-wrap: balance;
  }
  section p {
    margin: 18px 0 28px;
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    max-width: 560px;
  }
  legend {
    position: absolute;
    clip-path: inset(50%);
  }
  label {
    position: relative;
  }
  label input {
    position: absolute;
    inset: 0;
    opacity: 0;
    margin: 0;
    cursor: pointer;
  }
  label span {
    display: grid;
    place-items: center;
    height: 44px;
    padding: 0 14px;
    border-radius: 6px;
    background: var(--soft);
    transition: background-color 0.15s;
  }
  label:hover span {
    background: var(--press);
  }
  label input:checked + span {
    background: var(--act);
    color: var(--act-on);
  }
  label input:focus-visible + span {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  .try {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 28px;
  }
  .try theme-switch {
    color: var(--ink);
  }
  .box {
    min-width: 0;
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
  @media (max-width: 860px) {
    li,
    .slide,
    .sky,
    .button,
    .eclipse {
      grid-column: span 12;
    }
    section {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
