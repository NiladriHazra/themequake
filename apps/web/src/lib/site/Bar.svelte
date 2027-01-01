<script lang="ts">
  // the name, search, the code, and the theme switch once the big one is out of sight
  import type { Snippet } from "svelte";
  import Logo from "$lib/kit/Logo.svelte";
  import Sky from "$lib/kit/Sky.svelte";
  import Find from "$lib/site/Find.svelte";
  import Stars from "$lib/site/Stars.svelte";
  import { stage } from "$lib/stage.svelte";

  // another page has no list to search, and brings its own switch
  let { small = false, at, children }: { small?: boolean; at?: "switches"; children?: Snippet } = $props();
</script>

<header>
  <div class="left">
    <a class="brand title" href="/" aria-label="Themequake"><Logo size={24} /><span>Themequake</span></a>
    <a class="to" href="/switches" aria-current={at ? "page" : undefined}>Switches</a>
    <a class="to less" href="/#install">Install</a>
  </div>
  {#if at}<i></i>{:else}<Find />{/if}
  <div class="right" class:small={small && !stage.panel}>
    <Stars />
    {@render children?.()}
    {#if small && !stage.panel}
      <div class="switch" title="On the switch: {stage.e.name}"><span>{stage.e.name}</span><i></i></div>
    {/if}
  </div>
</header>
<!-- outside the header, so it stays in front of the page while the page is being taken apart -->
{#if small && !stage.panel}<div class="float" data-themequake><Sky /></div>{/if}

<style>
  header {
    position: sticky;
    z-index: 11;
    top: 0;
    display: grid;
    /* the sides never get narrower than what is in them: the search gives way */
    grid-template-columns: minmax(max-content, 1fr) minmax(0, 420px) minmax(max-content, 1fr);
    align-items: center;
    gap: 16px;
    height: var(--bar-h);
    padding: 0 var(--edge);
    background: var(--ground);
  }
  .left,
  .right,
  .switch,
  .brand {
    display: flex;
    align-items: center;
  }
  .left {
    gap: 24px;
  }
  .brand {
    gap: 9px;
    height: 44px;
    font-size: 19px;
    letter-spacing: -0.03em;
  }
  .to {
    padding: 10px 0;
    color: var(--muted);
    font-weight: 550;
    transition: color 0.15s;
  }
  .to:hover,
  .to[aria-current] {
    color: var(--ink);
  }
  .right {
    justify-content: flex-end;
    gap: 16px;
  }
  .switch {
    gap: 12px;
    font-weight: 550;
    white-space: nowrap;
    animation: in 0.45s var(--spring);
  }
  .switch i {
    width: 99px;
    height: 48px;
  }
  .float {
    position: fixed;
    z-index: 2147483100;
    top: 0;
    right: var(--edge);
    display: flex;
    align-items: center;
    height: var(--bar-h);
    pointer-events: none;
    animation: in 0.45s var(--spring);
  }
  .float > :global(*) {
    pointer-events: auto;
  }
  @keyframes in {
    from {
      translate: 24px 0;
    }
  }
  @media (max-width: 980px) {
    header {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }
    .less {
      display: none;
    }
  }
  @media (max-width: 1100px) {
    .switch span {
      display: none;
    }
  }
  @media (max-width: 760px) {
    header {
      gap: 12px;
    }
    .brand span,
    .to:not([aria-current]),
    .small > :global(a) {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .switch,
    .float {
      animation: none;
    }
  }
</style>
