<script lang="ts">
  // the best ones, side by side like the sheets of a book that is being leafed through. push it sideways, drag it, or use the
  // arrows. the one in the middle is open, and a click on it plays it on this page
  import { onMount, untrack } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { code } from "$lib/code";
  import type { Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  // the strongest lies open in the middle, with the next ones on both sides of it
  let { best }: { best: Entry[] } = $props();
  const list = $derived(best.reduce<Entry[]>((to, e, i) => (i % 2 ? [...to, e] : [e, ...to]), []));
  const first = $derived(list.indexOf(best[0]!));
  let track: HTMLElement;
  let now = $state(untrack(() => first));
  const e = $derived(list[now]!);

  // where the sheets are is read once per size. after that a frame only writes, and only the sheets that can be seen
  let step = 1;
  let items: { li: HTMLElement; sheet: HTMLElement; was: number }[] = [];
  function measure() {
    items = [...track.children].map((li) => ({ li: li as HTMLElement, sheet: li.firstElementChild as HTMLElement, was: NaN }));
    step = items.length > 1 ? items[1]!.li.offsetLeft - items[0]!.li.offsetLeft : 1;
    // a new size keeps the one that was open
    track.scrollLeft = now * step;
    lay();
  }
  function lay() {
    frame = 0;
    const at = track.scrollLeft / step;
    for (const [i, s] of items.entries()) {
      const d = Math.max(-4, Math.min(4, i - at));
      if (d === s.was) continue;
      s.was = d;
      // flat in the middle, and turned away by the time it is one place further
      const k = Math.max(-1, Math.min(1, d));
      const bend = k * (1.5 - 0.5 * k * k);
      const far = Math.abs(d);
      s.sheet.style.transform = `perspective(1500px) translate3d(${(bend * 13 - (d - k) * 24).toFixed(2)}%,0,${(-Math.abs(bend) * 210 - Math.max(0, far - 1) * 60).toFixed(1)}px) rotateY(${(-bend * 50).toFixed(2)}deg)`;
      s.li.style.zIndex = String(20 - Math.round(far * 2));
      s.li.style.visibility = far > 3.6 ? "hidden" : "";
    }
    now = Math.max(0, Math.min(list.length - 1, Math.round(at)));
  }
  let frame = 0;
  const moved = () => (frame ||= requestAnimationFrame(lay));
  const go = (i: number) => track.scrollTo({ left: Math.max(0, Math.min(list.length - 1, i)) * step, behavior: calm() ? "instant" : "smooth" });

  // a mouse has no sideways wheel: it takes hold of the sheets and throws them
  let held: { x: number; left: number; far: number; v: number; last: number; when: number } | null = null;
  let thrown = false;
  function grab(ev: PointerEvent) {
    thrown = false;
    if (ev.pointerType === "mouse" && ev.button === 0) held = { x: ev.clientX, left: track.scrollLeft, far: 0, v: 0, last: ev.clientX, when: ev.timeStamp };
  }
  function pull(ev: PointerEvent) {
    if (!held) return;
    const by = ev.clientX - held.x;
    held.far = Math.max(held.far, Math.abs(by));
    if (held.far < 6) return;
    track.style.scrollSnapType = "none";
    const ms = Math.max(1, ev.timeStamp - held.when);
    held.v += ((ev.clientX - held.last) / ms - held.v) * 0.4;
    held.last = ev.clientX;
    held.when = ev.timeStamp;
    track.scrollLeft = held.left - by;
  }
  function let_go() {
    if (!held) return;
    const { far, v } = held;
    held = null;
    if (far < 6) return;
    thrown = true;
    go(Math.round(track.scrollLeft / step - v * 0.9));
  }
  // snapping comes back once it lies still, or it would jump
  const rest = () => held || (track.style.scrollSnapType = "");

  function press(i: number, ev: MouseEvent) {
    if (thrown) return void (thrown = false);
    if (i === now) stage.show(list[i]!.id, ev);
    else go(i);
  }
  function keys(ev: KeyboardEvent) {
    const by = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    ev.preventDefault();
    go(now + by);
    (items[Math.max(0, Math.min(list.length - 1, now + by))]?.sheet as HTMLElement)?.focus({ preventScroll: true });
  }
  onMount(() => {
    const size = new ResizeObserver(measure);
    size.observe(track);
    return () => (size.disconnect(), cancelAnimationFrame(frame));
  });
</script>

<svelte:window onpointermove={pull} onpointerup={let_go} onpointercancel={let_go} />
<div class="reel">
  <ul bind:this={track} onscroll={moved} onscrollend={rest} onpointerdown={grab} ondragstart={(ev) => ev.preventDefault()}>
    {#each list as x, i (x.id)}
      <li>
        <button class={i === now ? "pic" : "side"} tabindex={i === now ? 0 : -1} aria-label={i === now ? `Play ${x.name} on this page` : `Go to ${x.name}`} onclick={(ev) => press(i, ev)} onkeydown={keys} onpointerenter={() => i === now && stage.near(x)}>
          <Film id={x.id} soon={Math.abs(i - first) < 2} turn={i === now} />
        </button>
      </li>
    {/each}
  </ul>
  <div class="about">
    <Button icon="left" aria-label="The one before" disabled={now === 0} onclick={() => go(now - 1)} />
    {#key e.id}
      <div class="text">
        <h3 class="serif">{e.name}</h3>
        <p>{e.line}</p>
      </div>
    {/key}
    <Button icon="right" aria-label="The next one" disabled={now === list.length - 1} onclick={() => go(now + 1)} />
  </div>
  <div class="do">
    <Button icon="tune" onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}">Customize</Button>
    <Copy kind="main" text={code(e, e.fx.defaults, null, prefs.how)} label="Copy code" size="m" name="Copy the code for {e.name}" />
  </div>
</div>

<style>
  .reel {
    --w: min(60vw, 92svh);
    margin: 0 calc(var(--edge) * -1);
    padding-bottom: 88px;
    overflow: hidden;
  }
  ul {
    display: flex;
    padding: 18px calc(50% - var(--w) * 0.5) 30px;
    overflow: auto hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    touch-action: pan-x pan-y;
  }
  ul::-webkit-scrollbar {
    display: none;
  }
  li {
    position: relative;
    flex: none;
    width: var(--w);
    scroll-snap-align: center;
  }
  li + li {
    margin-left: calc(var(--w) * -0.4);
  }
  li button {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 12px;
    background: var(--soft);
    overflow: hidden;
    will-change: transform;
    user-select: none;
  }
  .about {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    padding: 0 var(--edge);
  }
  .text {
    width: min(520px, 100%);
    text-align: center;
    animation: in 0.35s var(--ease);
  }
  @keyframes in {
    from {
      opacity: 0;
      translate: 0 8px;
    }
  }
  h3 {
    font-size: clamp(40px, 4.4vw, 64px);
    line-height: 1;
  }
  p {
    margin-top: 12px;
    min-height: 3.1em;
    color: var(--muted);
    text-wrap: balance;
  }
  .do {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin-top: 10px;
  }
  @media (max-width: 760px) {
    .reel {
      --w: 80vw;
      padding-bottom: 56px;
    }
    .about {
      gap: 8px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .text {
      animation: none;
    }
  }
</style>
