<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { effects } from "$lib/effects";
  import { prefs } from "$lib/prefs.svelte";
  import { source } from "$lib/repo";
  import Hero from "$lib/site/Hero.svelte";
  import Bar from "$lib/site/Bar.svelte";
  import Install from "$lib/site/Install.svelte";
  import Library from "$lib/site/Library.svelte";
  import Switches from "$lib/site/Switches.svelte";
  import Veil from "$lib/site/Veil.svelte";
  import Wordmark from "$lib/site/Wordmark.svelte";
  import { stage } from "$lib/stage.svelte";

  onMount(() => {
    const end = stage.start();
    prefs.read();
    stage.read();
    return end;
  });
  const other = () => {
    const rest = effects.filter((e) => e.id !== stage.id);
    return rest[Math.floor(Math.random() * rest.length)]!.id;
  };
  const any = (ev: MouseEvent) => stage.show(other(), ev);
  const swap = () => !stage.running && stage.load(other());
  const keys = (e: KeyboardEvent) => e.key === "Escape" && stage.drop();
  const about = `A component library of ${effects.length} light and dark theme switches. Plain JavaScript and shaders, no dependencies.`;
</script>

<svelte:head>
  <!-- the painting inside the headline is asked for by a script, which would be late -->
  <link rel="preload" href="/page/plume.webp" as="image" type="image/webp" fetchpriority="low" media="(prefers-reduced-motion: no-preference)" />
  <title>Themequake: theme switch components</title>
  <meta property="og:title" content="Themequake" />
  <meta property="og:description" content={about} />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{page.url.origin}/" />
  <meta property="og:image" content="{page.url.origin}/page/share.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="description" content={about} />
</svelte:head>
<svelte:window onkeydown={keys} />

<Veil />
<Bar />
<main>
  <Hero {any} />
  <Library><Switches /></Library>
  <Install {swap} />
</main>
<footer>
  <p>Page capture started from <a href="https://github.com/SiddDevZ/theme-fx">theme-fx</a> by Sid. The 3D models are by other people too: <a href="/themequake/cast/CREDITS.md">who made what</a>.</p>
  <nav aria-label="Library">
    <a href="/switches">Switches</a>
    <a href="/themequake/README.md">Docs</a>
    <a href="/themequake.zip" download>Download</a>
    <a href={source} target="_blank" rel="noreferrer">GitHub</a>
  </nav>
</footer>

<style>
  main {
    padding: 0 var(--edge);
  }
  main > :global(#install) {
    margin-top: clamp(96px, 18svh, 180px);
  }
  footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px 48px;
    margin-top: clamp(96px, 18svh, 180px);
    padding: 20px var(--edge) 24px;
    border-top: 1px solid var(--line);
    color: var(--muted);
  }
  footer nav {
    display: flex;
    gap: 4px;
    margin: 0 -10px;
  }
  nav a {
    padding: 10px;
    color: var(--ink);
  }
  p a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  a:hover {
    color: var(--ink);
  }
</style>
