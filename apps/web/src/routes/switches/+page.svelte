<script lang="ts">
  import { onMount } from "svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Logo from "$lib/kit/Logo.svelte";

  const looks = [
    { look: "button", name: "Button", text: "The sun draws in its rays and a moon is bitten out of it.", size: 112 },
    { look: "eclipse", name: "Eclipse", text: "The moon slides over the sun and leaves the ring lit.", size: 112 },
    { look: "slide", name: "Slide", text: "The plain one, for a settings row.", size: 76 },
    { look: "sky", name: "Sky", text: "Clouds sink, stars come out.", size: 92 },
    { look: "three", name: "Three", text: "Light, dark, or what the device does.", size: 64 },
    { look: "menu", name: "Menu", text: "The same three choices behind one small button.", size: 64 },
    { look: "word", name: "Word", text: "Letters that roll over, for a footer.", size: 0 },
  ];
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
  const tag = (look: string) => `<theme-switch look="${look}"></theme-switch>`;
  const camel = $derived(effect.replace(/-(\w)/g, (_, c) => c.toUpperCase()));
  const snippet = $derived(
    `<theme-switch look="button" key="d"></theme-switch>\n\n<script type="module">\n  import { theme } from "/themequake/switches/index.js";\n${effect === "none" ? "" : `  import ${camel} from "/themequake/effects/${effect}.js";\n\n  theme.use(${camel});\n`}</` + `script>`,
  );
</script>

<svelte:head>
  <title>Theme switches: Themequake</title>
  <meta name="description" content="Eight light and dark switches for real products. Keyboard and screen reader ready, they remember the choice and follow the device." />
</svelte:head>

<header>
  <a href="/"><Logo size={20} />Themequake</a>
  {#if ready}<theme-switch look="button" key="d" style="--switch-size: 40px"></theme-switch>{/if}
</header>

<main>
  <div class="top">
    <h1 class="serif">Eight switches you can ship today</h1>
    <p>Press any of them, or the D key. They all stay in step.</p>
  </div>

  <ul class="grid" class:ready>
    {#each looks as l (l.look)}
      <li class={l.look}>
        <div class="stage" style:--switch-size={l.size ? `${l.size}px` : undefined}>{#if ready}<theme-switch look={l.look}></theme-switch>{/if}</div>
        <div class="foot">
          <div><h2>{l.name}</h2><p>{l.text}</p></div>
          <Copy text={tag(l.look)} name="Copy the {l.name} tag" />
        </div>
      </li>
    {/each}
    <li class="cards">
      <div class="stage">{#if ready}<theme-switch look="cards"></theme-switch>{/if}</div>
      <div class="foot">
        <div><h2>Cards</h2><p>For a settings page. Each one shows what you will get.</p></div>
        <Copy text={tag("cards")} name="Copy the Cards tag" />
      </div>
    </li>
  </ul>

  <section>
    <div>
      <h2 class="serif">Add a quiet effect, or don't</h2>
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
      <Copy text={snippet} name="Copy the code" />
      <Code text={snippet} />
    </div>
  </section>
</main>

<style>
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--edge);
  }
  header a {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 44px;
  }
  main {
    padding: 0 var(--edge) clamp(80px, 14svh, 140px);
    --switch-ground: var(--raised);
  }
  .top {
    padding: clamp(40px, 9svh, 88px) 0 clamp(40px, 8svh, 80px);
  }
  h1 {
    font-size: clamp(42px, 6vw, 96px);
    line-height: 1;
    max-width: 9em;
    text-wrap: balance;
  }
  .top p {
    margin-top: 22px;
    font-size: 14px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 40px 16px;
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
  .stage {
    display: grid;
    place-items: center;
    height: clamp(210px, 24vw, 340px);
    border-radius: 8px;
    background: var(--soft);
  }
  .word .stage {
    --switch-text: 64px;
    font-family: var(--serif);
    font-weight: 300;
    letter-spacing: -0.03em;
  }
  .cards .stage {
    height: auto;
    display: block;
    padding: clamp(20px, 6vw, 88px) clamp(16px, 16vw, 260px);
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 16px;
    padding-top: 12px;
  }
  .foot h2 {
    font-size: 14px;
    font-weight: 500;
  }
  .foot p,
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
    font-size: clamp(34px, 3.7vw, 60px);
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
    background: var(--lamp);
    color: var(--on);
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
    display: grid;
    align-content: start;
    justify-items: end;
    border-radius: 8px;
    background: var(--soft);
    padding: 12px;
  }
  .box :global(pre) {
    justify-self: stretch;
    padding: 12px 10px 10px;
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
