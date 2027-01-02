<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  // where to go on the left and the code and the theme switch on the right, which stay with you
  import { preloadCode } from "$app/navigation";
  import { turn } from "$themequake/core/queue.js";
  import Logo from "$lib/kit/Logo.svelte";
  import Switch from "$lib/kit/Switch.svelte";
  import Charm from "$lib/site/Charm.svelte";
  import Stars from "$lib/site/Stars.svelte";

  // another page brings its own switch
  let { at, children }: { at?: "switches"; children?: Snippet } = $props();
  let wide = $state(40);
  // which of the two words is pointed at
  let on = $state("");
  const over = (name: string) => ({ onpointerenter: (ev: PointerEvent) => ev.pointerType === "mouse" && (on = name), onpointerleave: () => (on = ""), onfocus: () => (on = name), onblur: () => (on = "") });
  // once things have come to rest, the little switch moves by itself, one time
  let hint = $state(0);
  // over the opening it is only words. once the page has moved, it gets a ground of its own, so nothing runs into it
  let mark: HTMLElement;
  let solid = $state(false);
  onMount(() => {
    const eye = new IntersectionObserver(([x]) => (solid = !x!.isIntersecting));
    eye.observe(mark);
    const call = at ? 0 : setTimeout(() => turn(() => void hint++, 3), 5200);
    // the other pages are fetched while nothing else happens, so going there never waits for the network
    const next = setTimeout(() => ["/", "/switches", "/studio/hammerfall"].forEach((to) => preloadCode(to).catch(() => {})), at ? 1500 : 6000);
    return () => (eye.disconnect(), clearTimeout(call), clearTimeout(next));
  });
</script>

<span class="mark" bind:this={mark}></span>
<header class:solid>
  <nav aria-label="Main">
    <a class="home" href="/" aria-label="Themequake"><Logo size={20} /></a>
    <a class="tab" href="/#components" {...over("effects")}><Charm kind="sheet" on={on === "effects"} /><span>Effects</span></a>
    <a class="tab" href="/switches" aria-current={at ? "page" : undefined} {...over("switches")}><Charm kind="toggle" on={on === "switches"} {hint} /><span>Switches</span></a>
  </nav>
  <a class="brand serif" href="/"><Logo size={24} />Themequake</a>
  <div class="code" style:margin-right="{wide + 14}px"><Stars /></div>
</header>
<div class="theme" bind:clientWidth={wide}>{#if children}{@render children()}{:else}<Switch />{/if}</div>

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
    gap: 8px;
  }
  nav a {
    display: flex;
    align-items: center;
    height: 40px;
  }
  .tab {
    border-radius: 20px;
    padding: 0 18px 0 8px;
    font-size: 16px;
    background: var(--soft);
    transition: background-color 0.18s, scale 0.4s var(--spring);
  }
  .tab:hover,
  [aria-current] {
    background: var(--press);
  }
  .tab:active {
    scale: 0.965;
    transition-duration: 0.18s, 0.08s;
  }
  .tab > span {
    margin-left: -2px;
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
    .home {
      padding: 0 8px 0 0;
    }
  }
  /* a phone has room for the words and for one of the two things. it is the switch, which nobody would look for */
  @media (max-width: 560px) {
    .home,
    .tab > :global(.sheet) {
      display: none;
    }
    nav {
      gap: 4px;
      margin-left: -6px;
    }
    .tab {
      padding: 0 11px;
      font-size: 14px;
    }
    .tab:last-child {
      padding-left: 1px;
    }
    .tab > span {
      margin-left: 0;
    }
    .tab:last-child > span {
      margin-left: -5px;
    }
  }
  @media (max-width: 348px) {
    .code {
      display: none;
    }
  }
</style>
