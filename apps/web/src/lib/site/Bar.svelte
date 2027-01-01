<script lang="ts">
  import type { Snippet } from "svelte";
  // where to go and the theme switch, which stay with you, and the effect that switch is loaded with
  import Logo from "$lib/kit/Logo.svelte";
  import Switch from "$lib/kit/Switch.svelte";
  import Loaded from "$lib/site/Loaded.svelte";
  import Stars from "$lib/site/Stars.svelte";
  import { stage } from "$lib/stage.svelte";

  // another page brings its own switch
  let { at, children }: { at?: "switches"; children?: Snippet } = $props();
</script>

<header>
  <nav aria-label="Main">
    <a class="home" href="/" aria-label="Themequake"><Logo size={20} /></a>
    <a href="/#components">Effects</a>
    <a href="/switches" aria-current={at ? "page" : undefined}>Switches</a>
    {#if children}{@render children()}{:else}<Switch />{/if}
  </nav>
  <div class="brand">
    <a class="serif" href="/"><Logo size={24} />Themequake</a>
    <Stars />
  </div>
  {#if !at && !stage.panel}
    <Loaded />
  {/if}
</header>

<style>
  nav {
    position: fixed;
    z-index: 10;
    top: var(--edge);
    left: var(--edge);
    display: flex;
    align-items: center;
    padding: 4px;
    border-radius: 8px;
    background: var(--bar);
    backdrop-filter: blur(40px) saturate(1.4);
  }
  nav a {
    display: flex;
    align-items: center;
    height: 40px;
    padding: 0 16px;
    border-radius: 6px;
    transition: background-color 0.15s;
  }
  nav a:hover {
    background: var(--bar);
  }
  .home {
    display: none;
  }
  .brand {
    position: absolute;
    top: calc(var(--edge) + 4px);
    left: 50%;
    translate: -50% 0;
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .brand .serif {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    font-size: 30px;
  }
  @media (max-width: 980px) {
    .home {
      display: flex;
      padding: 0 12px;
    }
    /* the small logo is in the bar, so only GitHub is left, next to it */
    .brand {
      left: 346px;
      translate: none;
    }
    .brand .serif {
      display: none;
    }
  }
  @media (max-width: 760px) {
    .brand {
      top: var(--edge);
      left: auto;
      right: var(--edge);
    }
    nav a:not(.home) {
      padding: 0 8px;
    }
  }
  @media (max-width: 374px) {
    nav a:not(.home) {
      padding: 0 5px;
    }
  }
</style>
