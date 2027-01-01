<script lang="ts">
  // the name, the code, where to go, and the theme switch once the big one is out of sight
  import Logo from "$lib/kit/Logo.svelte";
  import Sky from "$lib/kit/Sky.svelte";
  import Stars from "$lib/site/Stars.svelte";
  import { stage } from "$lib/stage.svelte";

  let { small }: { small: boolean } = $props();
</script>

<header>
  <a class="brand serif" href="/"><Logo size={22} />Themequake</a>
  <Stars />
  <nav aria-label="Main">
    <a href="#components">Components</a>
    <a href="#install">Install</a>
  </nav>
  {#if small && !stage.panel}
    <div class="switch">
      <p><span>On the switch</span>{stage.e.name}</p>
      <Sky />
    </div>
  {/if}
</header>

<style>
  header {
    position: sticky;
    z-index: 11;
    top: 0;
    display: flex;
    align-items: center;
    gap: 14px;
    height: var(--bar-h);
    padding: 0 var(--edge);
    background: var(--ground);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 40px;
    font-size: 26px;
  }
  nav {
    display: flex;
    margin-left: auto;
  }
  nav a {
    display: flex;
    align-items: center;
    height: 40px;
    padding: 0 14px;
    border-radius: 8px;
    transition: background-color 0.15s;
  }
  nav a:hover {
    background: var(--soft);
  }
  .switch {
    display: flex;
    align-items: center;
    gap: 14px;
    padding-left: 10px;
    animation: in 0.45s var(--spring);
  }
  @keyframes in {
    from {
      translate: 24px 0;
    }
  }
  p {
    display: grid;
    line-height: 1.35;
    text-align: right;
    white-space: nowrap;
  }
  p span {
    color: var(--muted);
  }
  @media (max-width: 860px) {
    nav {
      display: none;
    }
    .switch {
      margin-left: auto;
    }
  }
  @media (max-width: 620px) {
    header {
      gap: 10px;
    }
    p {
      display: none;
    }
    .brand {
      font-size: 23px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .switch {
      animation: none;
    }
  }
</style>
