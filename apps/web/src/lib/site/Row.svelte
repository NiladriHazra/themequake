<script lang="ts">
  // the best ones in one flat row: the one in the middle is open, with a clean slice of its neighbours on either side.
  // it follows a finger, a trackpad or a mouse that takes hold of it, and settles on a card. anything that goes more down than
  // sideways belongs to the page
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { code } from "$lib/code";
  import type { Entry } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  // the strongest lies open. it goes round: after the last one comes the first again, so there is always a neighbour
  let { best: list }: { best: Entry[] } = $props();
  let now = $state(0);
  // whose film is here. the one in the middle comes first, and its neighbours do not slow it down
  const here: Record<string, boolean> = $state({});
  const e = $derived(list[now]!);

  let track: HTMLElement;
  let view: HTMLElement;
  // in cards, not in pixels, so that a new size changes nothing about where it is
  let at = 0;
  let to = at;
  let speed = 0;
  let step = 1;
  let frame = 0;
  let last = 0;
  const nth = (i: number) => ((i % list.length) + list.length) % list.length;
  // how many of these steps it is from where it is going to the i-th card, the short way round
  const way = (i: number) => nth(i - Math.round(to) + Math.floor(list.length / 2)) - Math.floor(list.length / 2);
  const turns: number[] = [];
  const lay = () => {
    track.style.transform = `translate3d(${(-at * step).toFixed(2)}px,0,0)`;
    // each card lies on the turn that is nearest to what is in view
    for (let i = 0; i < list.length; i++) {
      const turn = Math.round((at - i) / list.length);
      if (turns[i] !== turn) (track.children[i] as HTMLElement).style.transform = turn ? `translateX(${turn * list.length * step}px)` : "";
      turns[i] = turn;
    }
    const i = nth(Math.round(at));
    if (i !== now) now = i;
  };
  // a spring without a bounce. it keeps the speed of the hand that let go
  function tick(t: number) {
    const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
    last = t;
    const k = 13;
    const off = at - to;
    const v = speed + k * off;
    const e = Math.exp(-k * dt);
    at = to + (off + v * dt) * e;
    speed = (speed - k * v * dt) * e;
    frame = 0;
    if (Math.abs(at - to) < 0.0004 && Math.abs(speed) < 0.004) (at = to), (speed = 0), rest();
    else frame = requestAnimationFrame(tick);
    lay();
  }
  function go(i: number) {
    to = i;
    if (calm()) return (at = to), (speed = 0), lay();
    if (!frame) (last = performance.now()), (frame = requestAnimationFrame(tick));
  }
  // a card that came to lie under a still pointer was never entered
  const rest = () => track.children[now]?.matches(":hover") && stage.near(list[now]!);
  const stop = () => (cancelAnimationFrame(frame), (frame = 0));

  // wheel: a scroll is the row's or the page's, and that is settled once, at its start. in doubt it is the page's.
  // every small push adds up, and once it is quiet the row goes on to the card it was pushed towards
  let whose: "" | "row" | "page" = "";
  let fresh = false; // a swipe of its own, and not the last one going on after a short pause
  let [sx, sy, began, pushed, done, quiet] = [0, 0, 0, 0, 0, 0];
  // the end of a swipe only gets weaker. when it clearly grows again, that is the next one, running into it
  let [peak, low, before] = [0, 0, 0];
  function again(size: number, when: number) {
    const gap = when - before;
    before = when;
    const yes = (low < peak * 0.5 && size > low * 1.8 + 8) || (gap > 50 && size > 12 && size > peak * 0.8);
    if (yes) peak = low = size;
    else if (size > peak) peak = low = size;
    else low = Math.min(low, size);
    return yes;
  }
  /** The card it goes to from here. */
  function landing() {
    const on = Math.sign(pushed);
    if (Math.abs(pushed) < Math.min(70, step * 0.12)) return to;
    // the same swipe going on helps the card there. a new one, or one from a card at rest, goes at least one further
    const least = fresh || Math.abs(began - to) < 0.25 ? to + on : to;
    return on > 0 ? Math.max(least, Math.ceil(at - 0.12)) : Math.min(least, Math.floor(at + 0.12));
  }
  function wheel(ev: WheelEvent) {
    if (ev.ctrlKey) return;
    const turned = ev.shiftKey && !ev.deltaX;
    const unit = ev.deltaMode ? 16 : 1;
    const dx = (turned ? ev.deltaY : ev.deltaX) * unit;
    const dy = turned ? 0 : ev.deltaY * unit;
    clearTimeout(done);
    done = window.setTimeout(() => ((whose = ""), (sx = sy = 0)), 140);
    // what is left of a swipe must not hold up someone who goes on down the page
    if (whose === "row") (sx = sx * 0.8 + Math.abs(dx)), (sy = sy * 0.8 + Math.abs(dy));
    else (sx += dx), (sy += dy);
    if (whose === "row" && sy > 12 && sy > sx * 2) whose = "page";
    if (!whose && Math.hypot(sx, sy) >= 3) {
      whose = Math.abs(sx) > Math.abs(sy) * 1.3 ? "row" : "page";
      if (whose === "row") (fresh = true), (sx = Math.abs(sx)), (sy = Math.abs(sy)), (peak = low = Math.abs(dx)), (before = ev.timeStamp);
    }
    if (whose === "page") return;
    ev.preventDefault();
    if (!whose) return;
    // one notch of a mouse wheel is one card. it counts as 120, for 100 pixels in most places and for 4 on a mac,
    // where a trackpad counts three to a pixel
    const notch = Math.abs((ev as WheelEvent & { wheelDeltaX: number; wheelDeltaY: number })[turned ? "wheelDeltaY" : "wheelDeltaX"] || 0);
    const size = Math.abs(dx);
    if (ev.deltaMode || (notch >= 120 && notch % 120 === 0 && (size > 90 ? notch < size * 2 : notch > size * 6))) {
      if (Math.abs(to - at) < 2) go(Math.round(to) + Math.sign(dx));
      return;
    }
    const next = again(size, ev.timeStamp);
    // the last one gets its card, and this one starts from there
    if (next && quiet && landing() !== to) (to = landing()), (began = to), (pushed = 0);
    if (!quiet) (began = at), (pushed = 0), stop(), (speed = 0);
    if (next) fresh = true;
    pushed += dx;
    at += dx / step;
    lay();
    clearTimeout(quiet);
    quiet = window.setTimeout(() => {
      quiet = 0;
      const card = landing();
      fresh = false;
      go(card);
    }, 90);
  }

  let held: { id: number; x: number; y: number; at: number; px: number; when: number; v: number; mine: boolean } | null = null;
  let dragged = false;
  function grab(ev: PointerEvent) {
    dragged = false;
    if (ev.button || !ev.isPrimary) return;
    held = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, at, px: ev.clientX, when: ev.timeStamp, v: 0, mine: false };
  }
  function pull(ev: PointerEvent) {
    if (!held || ev.pointerId !== held.id) return;
    const by = ev.clientX - held.x;
    if (!held.mine) {
      if (Math.abs(by) < 7) return;
      held.mine = dragged = true;
      held.x = ev.clientX;
      held.at = at;
      stop();
      return;
    }
    const ms = ev.timeStamp - held.when;
    if (ms > 0) (held.v += ((ev.clientX - held.px) / ms - held.v) * 0.35), (held.px = ev.clientX), (held.when = ev.timeStamp);
    at = held.at - (ev.clientX - held.x) / step;
    lay();
  }
  function free(ev: PointerEvent) {
    if (!held || ev.pointerId !== held.id) return;
    const { mine, v, when } = held;
    held = null;
    if (!mine) return;
    speed = ev.timeStamp - when > 90 ? 0 : (-v * 1000) / step;
    go(Math.max(Math.floor(at), Math.min(Math.ceil(at), Math.round(at + speed * 0.18))));
  }

  function press(i: number, ev: MouseEvent) {
    if (dragged && ev.detail) return void (dragged = false);
    if (i === now) stage.show(list[i]!.id, ev);
    else go(Math.round(to) + way(i));
  }
  function keys(ev: KeyboardEvent) {
    const by = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    ev.preventDefault();
    go(Math.round(to) + by);
    track.children[nth(to)]?.querySelector("button")?.focus({ preventScroll: true });
  }
  onMount(() => {
    const size = new ResizeObserver(() => {
      const [a, b] = track.children as unknown as HTMLElement[];
      step = a && b ? b.offsetLeft - a.offsetLeft : 1;
      turns.length = 0;
      lay();
    });
    size.observe(view);
    view.addEventListener("wheel", wheel, { passive: false });
    return () => (size.disconnect(), view.removeEventListener("wheel", wheel), stop(), clearTimeout(quiet), clearTimeout(done));
  });
</script>

<svelte:window onpointermove={pull} onpointerup={free} onpointercancel={free} />
<div class="row">
  <div class="view" bind:this={view}>
    <ul bind:this={track} onpointerdown={grab} ondragstart={(ev) => ev.preventDefault()}>
      {#each list as x, i (x.id)}
        <li>
          <button tabindex={i === now ? 0 : -1} aria-label={i === now ? `Play ${x.name} on this page` : `Go to ${x.name}`} onclick={(ev) => press(i, ev)} onkeydown={keys} onpointerenter={() => i === now && stage.near(x)}>
            <Film id={x.id} soon={i < 2 || i === list.length - 1} turn={i === now} ahead={i === now || (!!here[e.id] && [1, list.length - 1].includes(nth(i - now)))} onready={() => (here[x.id] = true)} />
          </button>
        </li>
      {/each}
    </ul>
  </div>
  <div class="under">
    {#key e.id}
      <div class="text">
        <h3 class="serif">{e.name}</h3>
        <p>{e.line}</p>
      </div>
    {/key}
    <div class="do">
      <Button kind="bare" icon="tune" onclick={() => stage.tune(e.id)} aria-label="Customize {e.name}">Customize</Button>
      <Copy text={code(e, e.fx.defaults, null, prefs.how)} label="Copy code" size="m" name="Copy the code for {e.name}" />
      <span class="turn">
        <Button icon="left" aria-label="The one before" onclick={() => go(Math.round(to) - 1)} />
        <Button icon="right" aria-label="The next one" onclick={() => go(Math.round(to) + 1)} />
      </span>
    </div>
  </div>
</div>

<style>
  .row {
    /* large, but the name and the buttons stay on the screen with it */
    --w: min(100vw - 2 * var(--edge) - 200px, (100svh - 304px) * 1.5);
    --gap: 16px;
    margin: 0 calc(var(--edge) * -1);
    padding: 14px 0 40px;
  }
  .view {
    overflow-x: clip;
  }
  ul {
    display: flex;
    gap: var(--gap);
    width: max-content;
    padding-left: calc(50vw - var(--w) / 2);
    touch-action: pan-y pinch-zoom;
    user-select: none;
    will-change: transform;
  }
  li {
    flex: none;
    width: var(--w);
  }
  li button {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 3 / 2;
    border-radius: 8px;
    background: var(--soft);
    overflow: hidden;
    transition: scale 0.09s linear;
  }
  li button[tabindex="0"]:active {
    scale: 0.988;
  }
  li button:focus-visible {
    outline-offset: -4px;
  }
  .under {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24px;
    width: var(--w);
    margin: 16px auto 0;
  }
  .text {
    /* the longest line and the shortest one take the same room, so nothing below moves */
    min-height: 112px;
    animation: in 0.35s var(--ease);
  }
  @keyframes in {
    from {
      opacity: 0;
    }
  }
  h3 {
    font-size: 40px;
    line-height: 1.05;
  }
  p {
    margin-top: 10px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .do {
    display: flex;
    flex: none;
    gap: 4px;
    margin-top: 2px;
  }
  .turn {
    display: flex;
    gap: 4px;
    margin-left: 12px;
  }
  @media (max-width: 1200px) {
    .text {
      min-height: 132px;
    }
  }
  @media (max-width: 760px) {
    .row {
      --w: calc(100vw - 2 * var(--edge) - 24px);
      --gap: 10px;
      padding-bottom: 48px;
    }
    .under {
      flex-direction: column;
      gap: 14px;
    }
    .text {
      min-height: 86px;
    }
    h3 {
      font-size: 32px;
    }
    .do {
      width: 100%;
      margin-left: -10px;
    }
    .turn {
      margin-left: auto;
      margin-right: -10px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .text {
      animation: none;
    }
  }
</style>
