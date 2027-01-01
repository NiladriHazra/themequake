<script lang="ts">
  // the quiet effects as a strip of films. slide it sideways: the one in the middle is the one you get, and pressing it plays it here
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { find, type Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let { ids, at = $bindable() }: { ids: string[]; at: string } = $props();
  const list = $derived(ids.map(find).filter((e): e is Entry => !!e));
  const now = $derived(list.findIndex((e) => e.id === at));
  let row: HTMLElement;
  let wait = 0;

  const middle = (el: Element) => (el as HTMLElement).offsetLeft + (el as HTMLElement).offsetWidth / 2 - row.clientWidth / 2;
  const go = (i: number) => {
    const el = row.children[Math.max(0, Math.min(list.length - 1, i))];
    if (el) row.scrollTo({ left: middle(el), behavior: calm() ? "instant" : "smooth" });
  };
  // how far each one is from the middle decides how big and how bright it is
  function lay() {
    const x = row.scrollLeft;
    let best = 0, near = Infinity;
    [...row.children].forEach((el, i) => {
      const d = (middle(el) - x) / (el as HTMLElement).offsetWidth;
      (el as HTMLElement).style.setProperty("--far", String(Math.min(1, Math.abs(d))));
      if (Math.abs(d) < near) (near = Math.abs(d)), (best = i);
    });
    if (best !== now) at = list[best]!.id;
    clearTimeout(wait);
    wait = window.setTimeout(() => !stage.running && !stage.held && stage.id !== at && stage.load(at), 200);
  }
  onMount(() => {
    row.scrollLeft = middle(row.children[now]!);
    lay();
    const o = new ResizeObserver(lay);
    o.observe(row);
    return () => (o.disconnect(), clearTimeout(wait));
  });
  const press = (e: Entry, i: number, ev: MouseEvent) => (i === now ? stage.show(e.id, ev) : go(i));
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(now + by);
    (row.children[Math.max(0, Math.min(list.length - 1, now + by))]?.querySelector("button") as HTMLElement | null)?.focus({ preventScroll: true });
  };
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<ul bind:this={row} onscroll={lay} onkeydown={keys} aria-label="Effects">
  {#each list as e, i (e.id)}
    <li><button aria-label={i === now ? `Play ${e.name} on this page` : `Choose ${e.name}`} aria-current={i === now || undefined} tabindex={i === now ? 0 : -1} onclick={(ev) => press(e, i, ev)}><Film id={e.id} soon={Math.abs(i - now) < 3} /></button></li>
  {/each}
</ul>
<div class="under">
  <Button size="l" icon="back" aria-label="Previous effect" disabled={now === 0} onclick={() => go(now - 1)} />
  <div class="name">
    <h3 class="serif" aria-live="polite">{list[now]?.name}</h3>
    <p>{list[now]?.line}</p>
  </div>
  <Button size="l" icon="back" class="on-ward" aria-label="Next effect" disabled={now === list.length - 1} onclick={() => go(now + 1)} />
</div>

<style>
  ul {
    position: relative;
    display: flex;
    gap: 0;
    margin: 0 calc(var(--edge) * -1);
    padding: 0 calc(50% - var(--wide) / 2);
    --wide: min(74vw, 820px);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  ul::-webkit-scrollbar {
    display: none;
  }
  li {
    flex: none;
    width: var(--wide);
    scroll-snap-align: center;
    scroll-snap-stop: always;
    transform: scale(calc(1 - 0.14 * var(--far, 1)));
    opacity: calc(1 - 0.5 * var(--far, 1));
    will-change: transform;
  }
  li button {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 10px;
    background: var(--soft);
    overflow: hidden;
  }
  li button:focus-visible {
    outline-offset: -4px;
  }
  .under {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    margin-top: 28px;
  }
  .name {
    flex: 0 1 560px;
    min-width: 0;
    text-align: center;
  }
  h3 {
    font-size: clamp(34px, 3.4vw, 48px);
    line-height: 1.1;
  }
  .name p {
    margin-top: 8px;
    color: var(--muted);
    text-wrap: balance;
    min-height: 3.1em;
  }
  .under :global(.on-ward svg) {
    rotate: 180deg;
  }
</style>
