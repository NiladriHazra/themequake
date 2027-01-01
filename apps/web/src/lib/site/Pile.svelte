<script lang="ts">
  // a pile of pages that leans away from you. scrolling tips the front one over, then the next
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import type { Entry } from "$lib/effects";
  import { stage } from "$lib/stage.svelte";

  let { list, any }: { list: Entry[]; any: (ev: MouseEvent) => void } = $props();
  let box: HTMLElement;
  const cards: HTMLElement[] = $state([]);

  function lay(at: number) {
    cards.forEach((c, i) => {
      const s = i - at;
      // still in the pile, or on its way over the front edge
      const gone = Math.max(0, -s);
      const back = Math.max(0, s);
      c.style.transform = `translate3d(0,${(-back * 11 + gone * 105).toFixed(2)}%,${(-back * 130 + gone * 120).toFixed(1)}px) rotateX(${(-30 - back * 1.5 - gone * 50).toFixed(2)}deg)`;
      c.style.opacity = String(Math.max(0, 1 - Math.max(0, gone - 0.55) * 2.4));
      c.style.pointerEvents = gone > 0.5 ? "none" : "";
    });
  }
  onMount(() => {
    if (calm()) return lay(0);
    let wait = 0;
    const go = () => {
      wait = 0;
      const r = box.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      lay(k * (list.length - 2));
    };
    const ask = () => (wait ||= requestAnimationFrame(go));
    go();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(wait);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  });
</script>

<section class="pile other" bind:this={box}>
  <div class="view">
    <h2 class="serif">Your page had it coming</h2>
    <div class="stack">
      {#each list as e, i (e.id)}
        <button bind:this={cards[i]} style:z-index={list.length - i} onpointerenter={() => stage.near(e)} onclick={(ev) => stage.show(e.id, ev)} aria-label="Play {e.name} on this page">
          <img class="day" src="/films/{e.id}.webp" alt="" width="960" height="540" loading="lazy" />
          <img class="night" src="/films/{e.id}-night.webp" alt="" width="960" height="540" loading="lazy" />
          <span class="serif">{e.name}</span>
        </button>
      {/each}
    </div>
    <button class="any serif" onclick={any}>Surprise me</button>
  </div>
</section>

<style>
  .pile {
    height: 340svh;
    background: var(--ground);
    color: var(--ink);
  }
  .view {
    position: sticky;
    top: 0;
    height: 100svh;
    overflow: hidden;
    perspective: 1300px;
    perspective-origin: 50% 20%;
  }
  h2 {
    padding: clamp(72px, 9svh, 96px) var(--edge) 0;
    font-size: min(8vw, 14svh);
    line-height: 0.9;
    letter-spacing: -0.05em;
    text-align: center;
  }
  .stack {
    position: absolute;
    left: 50%;
    bottom: 4svh;
    width: min(62vw, 84svh);
    aspect-ratio: 16 / 9;
    translate: -50% 0;
    transform-style: preserve-3d;
  }
  .stack button {
    position: absolute;
    inset: 0;
    border-radius: 12px;
    overflow: hidden;
    transform-origin: 50% 100%;
    box-shadow: 0 -10px 40px #0005;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .stack span {
    position: absolute;
    left: 20px;
    top: 14px;
    padding: 0.06em 0.3em 0.14em;
    border-radius: 6px;
    background: var(--lamp);
    color: var(--on);
    font-size: clamp(20px, 2.4vw, 40px);
    line-height: 1;
  }
  .night,
  :global(.dark) .day {
    display: none;
  }
  :global(.dark) .night {
    display: block;
  }
  .any {
    position: absolute;
    z-index: 20;
    left: 50%;
    bottom: clamp(20px, 5svh, 52px);
    padding: 0.16em 0.5em 0.26em;
    border-radius: 10px;
    background: var(--lamp);
    color: var(--on);
    font-size: clamp(34px, 4.4vw, 76px);
    line-height: 1;
    white-space: nowrap;
    translate: -50% 0;
    transition: scale 0.35s var(--spring);
  }
  .any:hover {
    scale: 1.06;
  }
  .any:active {
    scale: 0.96;
  }
  @media (min-width: 761px) and (max-aspect-ratio: 1/1) {
    .stack {
      bottom: 16svh;
      width: 80vw;
    }
  }
  @media (max-width: 760px) {
    h2 {
      padding-top: 92px;
      font-size: 17vw;
    }
    .stack {
      width: 88vw;
      bottom: 15svh;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pile {
      height: 100svh;
    }
  }
</style>
