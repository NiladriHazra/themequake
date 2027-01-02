<script module lang="ts">
  // the last count we were told. it stays while you go from page to page
  let stars = $state<number | null>(null);
</script>

<script lang="ts">
  // the code on GitHub: one enamel badge in brass, with the mark and a gold star (tools/header). it leans towards the pointer and catches
  // the light there, sinks under the finger, and on a press the star spins and throws off a little gold. the link opens at once all the same.
  // how many people starred it is asked again every minute while someone is looking, and shown once it is a number worth showing
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { turn } from "$themequake/core/queue.js";
  import { easel, motor, moves, Spring, type Cells, type Easel } from "$lib/frames";
  import { source } from "$lib/repo";
  import { stage } from "$lib/stage.svelte";

  const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  const FROM = 100;

  // at rest, lit, pushed in, by day and by night. the star lies lit at 0 and has gone one point round at 16, which looks the same
  const BADGE: Cells = { y: 0, w: 98, h: 64, row: 3 }, STAR: Cells = { y: 128, w: 32, h: 32, row: 11 }, TURN = 16, AT = [52, 16, 32, 32] as const;
  let link: HTMLAnchorElement;
  let badge: HTMLElement;
  let pic: HTMLCanvasElement;
  let dust: HTMLCanvasElement;
  let pen: Easel | null = null;
  let over = $state(false);
  let down = $state(false);
  let moving = $state(false);
  let goal = 0;
  let to = [0, 0];
  const lit = new Spring(0, 260, 30), push = new Spring(0, 900, 46), star = new Spring(0, 90, 13), bright = new Spring(0, 1800, 84), tx = new Spring(0, 190, 19), ty = new Spring(0, 190, 19);
  const dark = $derived(stage.x > 0.5);

  const go = motor((s) => {
    const q = calm();
    const on = over || down;
    const ends = [lit.go(+on, s, q), push.go(+down, s, q), bright.go(+(on || star.at !== goal), s, q), star.go(q ? Math.round(star.at) : goal, s), tx.go(on && !q ? to[0]! : 0, s, q), ty.go(on && !q ? to[1]! : 0, s, q)];
    const f = Math.min(1, Math.max(0, lit.at)), p = Math.min(1, Math.max(0, push.at)), b = Math.min(1, Math.max(0, bright.at)), n = +dark * 3, rest = ends.every(Boolean);
    badge.style.transform = rest && !on ? "" : `perspective(260px) rotateX(${(-ty.at * 11).toFixed(2)}deg) rotateY(${(tx.at * 9).toFixed(2)}deg) translate(${(tx.at * 1.6).toFixed(2)}px, ${(ty.at * 1.2 + push.at * 0.8).toFixed(2)}px) scale(${(1 - push.at * 0.05).toFixed(4)})`;
    if (pen && (on || !rest)) {
      const k = (((star.at % 1) + 1) % 1) * TURN;
      pen.clear();
      pen.put(BADGE, n, 1 - f);
      pen.put(BADGE, n + 1, f * (1 - p));
      pen.put(BADGE, n + 2, f * p);
      // the next row on the sheet shines through at the edge, where the badge never comes
      pen.clear(0, 58, 98, 6);
      // the star lies still and lit, as in the picture
      const same = star.at === goal && f > 0.998 && p < 0.002;
      if (!same) pen.clear(...AT);
      // round the star, what lies there at rest and pushed in comes from those same pictures. once it turns, only the turning one is there
      if (!same) for (const [i, much] of [[n, 1 - b], [n + 2, b * p]] as const) pen.put({ x: (i % 3) * 98 + AT[0], y: Math.floor(i / 3) * 64 + AT[1], w: 32, h: 32, row: 1 }, 0, much, AT[0], AT[1]);
      if (!same) pen.put({ ...STAR, from: +dark * 17 }, k, b * (1 - p), AT[0], AT[1]);
      pen.shine(49 + tx.at * 34, 32 + ty.at * 18, 26, f * (1 - p * 0.6) * 0.5, [AT[0] + 16, AT[1] + 16, 19]);
    }
    moving = !!pen && (on || !rest);
    return !rest;
  });
  const ready = () => moves({ y: 0, w: 354, h: 256, row: 1 }, 1).then((img) => pic && ((pen ??= easel(pic, 98, 64, img, 3)), go.wake()), () => {});
  $effect(() => {
    void dark;
    void over;
    void down;
    go.wake();
  });

  // gold dust off the star. it is drawn over the header and falls away in well under a second
  type Fleck = { x: number; y: number; a: number; b: number; r: number; w: number; t: number; age: number };
  let flecks: Fleck[] = [];
  const W = 150, H = 120;
  const fall = motor((s) => {
    const g = dust.getContext("2d")!;
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, W, H);
    flecks = flecks.filter((d) => (d.age += s) < d.t);
    for (const d of flecks) {
      (d.a *= 1 - 2.6 * s), (d.b = d.b * (1 - 2.2 * s) + 190 * s), (d.x += d.a * s), (d.y += d.b * s);
      // it tumbles, so its face opens and closes, and it flashes when it faces the light
      const turn = d.w * d.age, face = Math.cos(turn), k = 1 - d.age / d.t, r = d.r * Math.min(1, k * 2.2);
      g.save();
      g.translate(d.x, d.y);
      g.rotate(turn * 0.6);
      g.scale(1, Math.max(0.18, Math.abs(face)));
      g.fillStyle = face > 0.55 ? "#fff0c4" : face > -0.2 ? "#f3bd62" : "#b27a2c";
      g.beginPath();
      g.moveTo(0, -r), g.lineTo(r * 0.72, 0), g.lineTo(0, r), g.lineTo(-r * 0.72, 0);
      g.fill();
      g.restore();
    }
    return flecks.length > 0;
  });
  function shine() {
    if (calm()) return;
    goal = Math.round(star.at) + 3;
    go.wake();
    (dust.width = W * 2), (dust.height = H * 2);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, v = 60 + Math.random() * 80;
      flecks.push({ x: W / 2 + Math.cos(a) * 9, y: 46 + Math.sin(a) * 9, a: Math.cos(a) * v, b: Math.sin(a) * v - 34, r: 0.7 + Math.random() * 0.9, w: 7 + Math.random() * 11, t: 0.32 + Math.random() * 0.26, age: 0 });
    }
    fall.wake();
  }

  const aim = (ev: PointerEvent) => {
    if (ev.pointerType === "touch") return;
    const r = link.getBoundingClientRect();
    to = [Math.max(-1, Math.min(1, ((ev.clientX - r.left) / 74) * 2 - 1)), Math.max(-1, Math.min(1, ((ev.clientY - r.top) / 40) * 2 - 1))];
    go.wake();
  };
  // it always turns on, never back
  const come = () => {
    if (over) return;
    over = true;
    if (!calm()) goal = Math.max(goal, Math.round(star.at) + 1);
    if (!pen) ready();
  };
  const leave = () => ((over = false), (to = [0, 0]));

  onMount(() => {
    turn(ready, 3);
    const ask = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/stars");
        if (r.ok) stars = (await r.json()).stars ?? stars;
      } catch {
        // no count is fine, the link still works
      }
    };
    ask();
    const again = setInterval(ask, 60_000);
    document.addEventListener("visibilitychange", ask);
    return () => (clearInterval(again), go.stop(), fall.stop(), document.removeEventListener("visibilitychange", ask));
  });
</script>

<svelte:window onpointerup={() => (down = false)} onpointercancel={() => (down = false)} />
<a
  bind:this={link}
  href={source}
  target="_blank"
  rel="noreferrer"
  aria-label={stars === null ? "Star the code on GitHub" : `Star the code on GitHub, ${stars} ${stars === 1 ? "star" : "stars"} so far`}
  class:moving
  onpointerenter={(ev) => ev.pointerType !== "touch" && (aim(ev), come())}
  onpointermove={aim}
  onpointerleave={leave}
  onpointerdown={(ev) => !ev.button && (down = true)}
  onclick={shine}
  onfocus={(ev) => ev.currentTarget.matches(":focus-visible") && come()}
  onblur={leave}
>
  <span class="badge" bind:this={badge}><canvas class="pic" bind:this={pic} aria-hidden="true"></canvas></span>
  <canvas class="dust" bind:this={dust} width="0" height="0" aria-hidden="true"></canvas>
  {#if stars !== null && stars >= FROM}{#key stars}<span class="n">{short.format(stars)}</span>{/key}{/if}
</a>

<style>
  a {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    border-radius: 20px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
  }
  /* it has a layer of its own from the start, so nothing is set up when the pointer arrives */
  .badge {
    position: relative;
    width: 74px;
    height: 40px;
    will-change: transform;
  }
  /* a class and not the tag: while an effect plays, the page is a picture in which this is an image */
  .badge::before,
  .pic {
    content: "";
    position: absolute;
    inset: -12px;
    width: 98px;
    height: 64px;
    pointer-events: none;
  }
  .badge::before {
    background: image-set(url("/page/header/rest.webp") 2x, url("/page/header/rest-3x.webp") 3x) 0 0 / 196px 168px no-repeat;
  }
  :global(.dark) .badge::before {
    background-position-x: -98px;
  }
  /* while it leans the browser bends a copy of it, and one in the screen's own dots comes out blurred. so the copy is made twice as large */
  .pic {
    visibility: hidden;
    width: 196px;
    height: 128px;
    transform: scale(0.5);
    transform-origin: 0 0;
    will-change: transform;
  }
  .moving .pic {
    visibility: visible;
  }
  /* the star is 56px from the left and 20px from the top */
  .dust {
    position: absolute;
    left: -19px;
    top: -26px;
    width: 150px;
    height: 120px;
    pointer-events: none;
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
