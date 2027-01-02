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
    const call = at ? 0 : setTimeout(() => turn(() => void hint++, 4), 5200);
    // the other pages are fetched one by one while nothing else happens, so going there never waits for the network
    const next = setTimeout(() => ["/", "/switches", "/studio/hammerfall"].forEach((to) => turn(() => preloadCode(to).catch(() => {}), 4)), at ? 1500 : 6000);
    return () => (eye.disconnect(), clearTimeout(call), clearTimeout(next));
  });
</script>

<span class="mark" bind:this={mark}></span>
<header class:solid>
  <nav aria-label="Main">
    <a class="home" href="/" aria-label="Themequake"><Logo size={20} /></a>
    <a class="tab" href="/#components" aria-current={at ? undefined : "page"} {...over("effects")}><Charm kind="sheet" on={on === "effects"} /><span>Effects</span></a>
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
    /* a key that stands a little out of the page, and the one of the page you are on is held down */
    --top: #fdfcf8;
    --low: #ece9e0;
    --lip: #fff;
    --cast: #4a432f;
    position: relative;
    isolation: isolate;
    background: var(--low);
    box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--cast) 22%, transparent), 0 1px 1px color-mix(in srgb, var(--cast) 14%, transparent), 0 5px 10px -4px color-mix(in srgb, var(--cast) 26%, transparent);
    transition: scale 0.4s var(--spring);
  }
  :global(.dark) .tab {
    --top: #3d3d37;
    --low: #2a2a26;
    --lip: #ffffff2b;
    --cast: #000;
  }
  /* the light on it. only its strength changes */
  .tab::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(var(--top), #fff0 90%);
    box-shadow: inset 0 1px 0 var(--lip);
    opacity: 0.72;
    transition: opacity 0.18s;
  }
  .tab:hover::before {
    opacity: 1;
  }
  .tab:active {
    scale: 0.965;
    transition-duration: 0.08s;
  }
  [aria-current] {
    background: var(--press);
    box-shadow: inset 0 1px 3px color-mix(in srgb, var(--cast) 34%, transparent), inset 0 0 0 0.5px color-mix(in srgb, var(--cast) 20%, transparent), 0 1px 0 var(--lip);
  }
  :global(.dark) [aria-current] {
    background: #11110f;
  }
  [aria-current]::before,
  [aria-current]:hover::before {
    opacity: 0;
  }
  .tab > span {
    margin-left: 1px;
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
  @media (max-width: 560px) {
    .home {
      display: none;
    }
    nav {
      gap: 4px;
      margin-left: -8px;
    }
    .tab {
      padding: 0 10px 0 1px;
      font-size: 14px;
    }
    .tab > span:last-child {
      margin-left: -4px;
    }
    /* smaller, so its pocket stays inside the round end */
    .tab > :global(.sheet) {
      scale: 0.84;
      margin: 0 -3px 0 3px;
    }
  }
  @media (max-width: 408px) {
    .tab {
      padding-right: 9px;
      font-size: 13px;
    }
    .code {
      translate: 6px;
    }
  }
  /* a small phone has room for the words and for one of the two things. it is the switch, which nobody would look for */
  @media (max-width: 384px) {
    .tab > :global(.sheet) {
      display: none;
    }
    .tab:nth-last-child(2) {
      padding-left: 9px;
    }
    .tab:nth-last-child(2) > span:last-child {
      margin-left: 0;
    }
  }
  @media (max-width: 348px) {
    .code {
      display: none;
    }
  }
</style>
