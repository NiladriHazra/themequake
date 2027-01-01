<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  // where to go on the left and the code and the theme switch on the right, which stay with you
  import Logo from "$lib/kit/Logo.svelte";
  import Switch from "$lib/kit/Switch.svelte";
  import Stars from "$lib/site/Stars.svelte";
  import { stage } from "$lib/stage.svelte";

  // another page brings its own switch
  let { at, children }: { at?: "switches"; children?: Snippet } = $props();
  let wide = $state(68);
  // over the opening it is only words. once the page has moved, it gets a ground of its own, so nothing runs into it
  let mark: HTMLElement;
  let solid = $state(false);
  onMount(() => {
    const eye = new IntersectionObserver(([x]) => (solid = !x!.isIntersecting));
    eye.observe(mark);
    return () => eye.disconnect();
  });
</script>

<span class="mark" bind:this={mark}></span>
<header class:solid>
  <nav aria-label="Main">
    <a class="home" href="/" aria-label="Themequake"><Logo size={20} /></a>
    <a href="/#components">Effects</a>
    <a href="/switches" aria-current={at ? "page" : undefined}>Switches</a>
  </nav>
  <a class="brand serif" href="/"><Logo size={24} />Themequake</a>
  {#if !stage.panel}<div class="code" style:margin-right="{wide + 10}px"><Stars /></div>{/if}
</header>
{#if !stage.panel}
  <div class="theme" bind:clientWidth={wide}>{#if children}{@render children()}{:else}<Switch />{/if}</div>
{/if}

<style>
  .mark {
    position: absolute;
    top: 20px;
    width: 1px;
    height: 1px;
  }
  header {
    position: fixed;
    z-index: 10;
    inset: 0 0 auto;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    height: 72px;
    padding: 0 var(--edge);
    pointer-events: none;
  }
  /* only its strength changes, which costs the browser nothing */
  header::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0;
    background: var(--ground);
    opacity: 0;
    transition: opacity 0.2s;
  }
  .solid::before {
    opacity: 1;
  }
  header > * {
    pointer-events: auto;
  }
  nav {
    display: flex;
    justify-self: start;
    gap: 2px;
    margin-left: -14px;
  }
  nav a {
    display: flex;
    align-items: center;
    height: 40px;
    padding: 0 14px;
    border-radius: 8px;
    transition: background-color 0.15s;
  }
  nav a:hover,
  [aria-current] {
    background: var(--soft);
  }
  .home {
    display: none;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    font-size: 30px;
  }
  .code {
    justify-self: end;
  }
  .theme {
    position: fixed;
    z-index: 2147483100;
    top: 16px;
    right: var(--edge);
    display: flex;
  }
  @media (max-width: 760px) {
    header {
      grid-template-columns: 1fr auto;
    }
    .home {
      display: flex;
    }
    .brand {
      display: none;
    }
    nav a {
      padding: 0 10px;
    }
    nav {
      margin-left: -10px;
    }
  }
  @media (max-width: 348px) {
    .code {
      display: none;
    }
  }
</style>
