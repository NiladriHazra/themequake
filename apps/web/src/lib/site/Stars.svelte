<script lang="ts">
  // the code on GitHub: one enamel badge in brass, with the mark and a gold star (tools/header). point at it and the star turns by one point.
  // how many people starred it is asked again every minute while someone is looking, and shown once it is a number worth showing
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { calm } from "$themequake/core/page.js";
  import { turn } from "$themequake/core/queue.js";
  import { show, strip } from "$lib/frames";
  import { source } from "$lib/repo";
  import { stage } from "$lib/stage.svelte";

  let fresh = $state<number | null>(null);
  const stars = $derived<number | null>(fresh ?? page.data.stars ?? null);
  const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

  const MANY = 17, FROM = 100;
  let pic: HTMLCanvasElement;
  let lit = $state(false);
  let down = $state(false);
  let moving = $state(false);
  const dark = $derived(stage.x > 0.5);
  let at = 0, speed = 0, last = 0, frame = 0;
  const sets: (HTMLImageElement | undefined)[] = [];
  const get = (night: boolean) => strip(night ? "badge-night" : "badge-day").then((i) => (sets[+night] = i), () => {});
  function tick(now: number) {
    const s = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    const to = +lit;
    if (calm()) (at = to), (speed = 0);
    else
      for (let i = 0; i < 4; i++) {
        speed += ((to - at) * 130 - speed * 17) * (s / 4);
        at += speed * (s / 4);
      }
    const still = Math.abs(to - at) < 0.002 && Math.abs(speed) < 0.02;
    if (still) at = to;
    const img = sets[+dark];
    if (img) show(pic.getContext("2d")!, img, MANY, at * (MANY - 1));
    moving = at !== 0 && !!img;
    frame = still ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => void (frame ||= ((last = performance.now()), requestAnimationFrame(tick)));
  $effect(() => {
    const night = dark;
    if (!lit && !at) return;
    wake();
    if (!sets[+night]) get(night).then(wake);
  });

  onMount(() => {
    turn(() => get(stage.x > 0.5), 3);
    const ask = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/stars");
        if (r.ok) fresh = (await r.json()).stars ?? fresh;
      } catch {
        // no count is fine, the link still works
      }
    };
    ask();
    const again = setInterval(ask, 60_000);
    document.addEventListener("visibilitychange", ask);
    return () => (clearInterval(again), cancelAnimationFrame(frame), document.removeEventListener("visibilitychange", ask));
  });
</script>

<svelte:window onpointerup={() => (down = false)} onpointercancel={() => (down = false)} />
<a
  href={source}
  target="_blank"
  rel="noreferrer"
  aria-label={stars === null ? "Star the code on GitHub" : `Star the code on GitHub, ${stars} ${stars === 1 ? "star" : "stars"} so far`}
  class:moving
  class:down
  onpointerenter={() => (lit = true)}
  onpointerleave={() => (lit = false)}
  onpointerdown={() => (down = true)}
  onfocus={(ev) => (lit = ev.currentTarget.matches(":focus-visible"))}
  onblur={() => (lit = false)}
>
  <span class="badge"><canvas bind:this={pic} aria-hidden="true"></canvas></span>
  {#if stars !== null && stars >= FROM}{#key stars}<span class="n">{short.format(stars)}</span>{/key}{/if}
</a>

<style>
  a {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    border-radius: 20px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
  }
  .badge {
    position: relative;
    width: 74px;
    height: 40px;
    transition: scale 0.45s var(--spring);
  }
  .down .badge {
    scale: 0.96;
    transition-duration: 0.1s;
  }
  .badge::before,
  canvas {
    content: "";
    position: absolute;
    inset: -12px;
    width: 98px;
    height: 64px;
    background: center / 100% 100% no-repeat;
    pointer-events: none;
  }
  .badge::before {
    background-image: image-set(url("/page/header/badge-day.webp") 2x, url("/page/header/badge-day-3x.webp") 3x);
  }
  :global(.dark) .badge::before {
    background-image: image-set(url("/page/header/badge-night.webp") 2x, url("/page/header/badge-night-3x.webp") 3x);
  }
  canvas,
  .moving .badge::before {
    visibility: hidden;
  }
  .moving canvas {
    visibility: visible;
  }
  .n {
    animation: up 0.4s var(--spring);
  }
  @keyframes up {
    from {
      translate: 0 6px;
    }
  }
</style>
