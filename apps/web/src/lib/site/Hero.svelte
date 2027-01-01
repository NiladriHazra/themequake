<script lang="ts" module>
  // the things that do the damage, each with the effect it belongs to
  const things = [
    { id: "hammerfall", name: "Hammer", go: "Throw it", big: 1.18, load: () => import("$themequake/models/hammer.js") },
    { id: "sentinel", name: "Shield", go: "Throw it", big: 1, load: () => import("$themequake/models/shield.js") },
    { id: "webspinner", name: "Spider", go: "Let it loose", big: 1.1, load: () => import("$themequake/models/spider.js") },
    { id: "spectrum", name: "Prism", go: "Light it", big: 1.1, load: () => import("$themequake/models/prism.js") },
  ];
  const TITLE = "Dark mode, but something happens to your page";
</script>

<script lang="ts">
  // the headline, and a real object that has landed in it. letters get out of its way, and out of the way of the pointer
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { portrait, type Pose } from "$lib/portrait.js";
  import Button from "$lib/kit/Button.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import { effects } from "$lib/effects";
  import { stage } from "$lib/stage.svelte";

  let { any }: { any: (ev: MouseEvent) => void } = $props();
  const words = TITLE.split(" ");
  const items = things.map((p) => ({ id: p.id, name: p.name }));
  let id = $state(things[0]!.id);
  const now = $derived(things.find((p) => p.id === id)!);

  let box: HTMLElement;
  let head: HTMLElement;
  let thing: HTMLButtonElement;
  let canvas: HTMLCanvasElement;
  let there = $state(true);

  type Letter = { el: HTMLElement; x: number; y: number; dx: number; dy: number; a: number; vx: number; vy: number; va: number };
  let letters: Letter[] = [];
  let draw: ((pose?: Pose) => boolean) | null = null;
  const own = new Map<string, unknown>();
  let drop = 0; // 1 is out of sight above, 0 is landed
  let fall = false;
  let hit: [number, number, number] = [0, 0, 1];
  let mouse: [number, number] | null = null;
  let look = [0, 0];
  let frame = 0;
  let share = 1; // how much of the full size it is drawn in. a machine that can't keep up gets less

  function measure() {
    for (const l of letters) l.el.style.transform = "";
    const o = box.getBoundingClientRect();
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      l.x = r.left - o.left + r.width / 2;
      l.y = r.top - o.top + r.height / 2;
    }
    // measured where it lands, not where it happens to be on the way down
    const was = thing.style.transform;
    thing.style.transform = "";
    const t = thing.getBoundingClientRect();
    thing.style.transform = was;
    // more dots than the screen has, or its thin bright edges crawl
    const dots = Math.round(Math.min(1400, t.width * Math.max(devicePixelRatio, 1.75)) * share);
    if (Math.abs(canvas.width - dots) > 8) {
      canvas.width = canvas.height = dots;
      draw?.({ big: now.big });
    }
    hit = [t.left - o.left + t.width / 2, t.top - o.top + t.height / 2, t.width * 0.62];
    put();
  }
  const put = () => {
    for (const l of letters) l.el.style.transform = `translate(${l.dx.toFixed(2)}px,${l.dy.toFixed(2)}px) rotate(${l.a.toFixed(4)}rad)`;
  };
  // where a letter wants to be, with everything that leans on it
  function rest(l: Letter): [number, number, number] {
    let [x, y, a] = [0, 0, 0];
    const lean = (px: number, py: number, reach: number, by: number) => {
      const [ex, ey] = [l.x - px, l.y - py];
      const d = Math.hypot(ex, ey) || 1;
      const k = Math.max(0, 1 - d / reach) ** 1.6 * by;
      x += (ex / d) * k;
      y += (ey / d) * k;
      a += ((ex / d) * k) / 260;
    };
    lean(hit[0], hit[1], hit[2], hit[2] * 0.13 * (1 - drop));
    if (mouse) lean(mouse[0], mouse[1], 190, 46);
    return [x, y, a];
  }
  function slam() {
    for (const l of letters) {
      const [ex, ey] = [l.x - hit[0], l.y - hit[1]];
      const d = Math.hypot(ex, ey) || 1;
      const k = 2600 * Math.exp(-d / (hit[2] * 0.9));
      l.vx += (ex / d) * k;
      l.vy += (ey / d) * k - k * 0.35;
      l.va += (ex / d) * k * 0.006;
    }
  }

  async function bring(to: string) {
    const p = things.find((q) => q.id === to)!;
    if (!own.has(to)) own.set(to, (await p.load()).default);
    if (to !== id) return;
    // each one has a canvas of its own look, so the old context goes with the old object
    const fresh = canvas.cloneNode() as HTMLCanvasElement;
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.replaceWith(fresh);
    canvas = fresh;
    draw = portrait(fresh, own.get(to) as object);
    if (!draw({ big: p.big })) return void (there = false);
    if (!calm()) (drop = 1), (fall = true);
    else drop = 0;
    thing.style.visibility = "";
  }
  async function swap(to: string) {
    id = to;
    await bring(to).catch(() => (there = false));
  }

  onMount(() => {
    letters = [...head.querySelectorAll<HTMLElement>("i")].map((el) => ({ el, x: 0, y: 0, dx: 0, dy: 0, a: 0, vx: 0, vy: 0, va: 0 }));
    const quiet = calm();
    let seen = true;
    let last = performance.now();
    let slow = 0;
    const size = new ResizeObserver(measure);
    document.fonts.ready.then(() => (measure(), size.observe(box)));
    const eye = new IntersectionObserver(([x]) => (seen = x!.isIntersecting));
    eye.observe(box);
    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((ms - last) / 1000, 0.034);
      const real = ms - last;
      last = ms;
      if (!seen || stage.running || stage.held) return;
      if (fall) {
        drop = Math.max(0, drop - dt * (0.6 + (1 - drop) * 7));
        if (!drop) (fall = false), slam();
      }
      for (const l of letters) {
        const [x, y, a] = rest(l);
        l.vx += ((x - l.dx) * 190 - l.vx * 15) * dt;
        l.vy += ((y - l.dy) * 190 - l.vy * 15) * dt;
        l.va += ((a - l.a) * 190 - l.va * 15) * dt;
        l.dx += l.vx * dt;
        l.dy += l.vy * dt;
        l.a += l.va * dt;
      }
      put();
      if (!draw) return;
      slow = real > 26 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 14 && canvas.width > 300) (share *= 0.7), (canvas.width = canvas.height = Math.round(canvas.width * 0.7)), (slow = 0);
      const to = mouse ? [(mouse[0] - hit[0]) / innerWidth, (mouse[1] - hit[1]) / innerHeight] : [0, 0];
      look = look.map((v, i) => v + (to[i]! - v) * Math.min(1, dt * 5));
      thing.style.transform = `translateY(${(-drop * 130).toFixed(2)}%)`;
      draw({ yaw: base.yaw + look[0]! * 1.5 + Math.sin(ms / 1900) * 0.13, pitch: base.pitch + look[1]! * 0.9 + Math.sin(ms / 2600) * 0.06, roll: base.roll - drop * 1.4 + Math.sin(ms / 2300) * 0.035, big: now.big, sec: ms / 1000, j: base.j });
    };
    bring(id)
      .catch(() => (there = false))
      .then(() => !quiet && ((last = performance.now()), (frame = requestAnimationFrame(tick))));
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  });
  const base = $derived.by(() => {
    void there;
    const s = (own.get(id) as { show?: Pose } | undefined)?.show ?? {};
    return { yaw: s.yaw ?? 0, pitch: s.pitch ?? 0, roll: s.roll ?? 0, j: s.j };
  });
  const move = (ev: PointerEvent) => {
    if (ev.pointerType !== "mouse") return;
    const o = box.getBoundingClientRect();
    mouse = [ev.clientX - o.left, ev.clientY - o.top];
  };
</script>

<section class="hero" role="presentation" bind:this={box} onpointermove={move} onpointerleave={() => (mouse = null)}>
  <h1 class="serif" bind:this={head} aria-label={TITLE}>
    {#each words as w}<span aria-hidden="true">{#each w as c}<i>{c}</i>{/each}</span>{" "}{/each}
  </h1>
  <button class="thing" class:gone={!there} style:visibility="hidden" bind:this={thing} onpointerenter={() => stage.near(stage.e)} onclick={(ev) => stage.show(id, ev)} aria-label="{now.go}: play {now.name.toLowerCase()} on this page">
    <canvas bind:this={canvas} width="760" height="760"></canvas>
    <span class="go">{now.go}</span>
  </button>
  <div class="under">
    <div class="say">
      <p>Theme switches that take your real page apart. Click anything with a picture, and it happens right here.</p>
      <Button kind="main" size="l" onclick={any}>Surprise me</Button>
      <Button size="l" href="#components">Browse all {effects.length}</Button>
    </div>
    {#if there}<div class="pick"><Seg label="What lands on the headline" {items} value={id} onset={swap} /></div>{/if}
  </div>
</section>

<style>
  .hero {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: max(100svh, 640px);
    margin: 0 calc(var(--edge) * -1);
    padding: clamp(96px, 15svh, 150px) var(--edge) var(--edge);
    overflow: hidden;
  }
  h1 {
    /* the longest line, "something happens", reaches from edge to edge. on a low screen the height decides */
    font-size: min((100vw - 50px) / 7.5, 24svh);
    line-height: 0.88;
    letter-spacing: -0.055em;
    margin-left: -0.04em;
    max-width: 7.7em;
  }
  h1 span {
    display: inline-block;
    white-space: nowrap;
  }
  h1 i {
    display: inline-block;
    font-style: normal;
    will-change: transform;
  }
  .thing {
    position: absolute;
    z-index: 2;
    right: 0;
    bottom: -2svh;
    width: min(48vw, 72svh);
    aspect-ratio: 1;
    filter: drop-shadow(-10px 34px 26px #1b1a1459);
  }
  .thing :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
    /* the shadow on the floor runs out before the picture does */
    mask-image: linear-gradient(90deg, transparent, #000 9% 91%, transparent);
  }
  .gone {
    display: none;
  }
  .go {
    position: absolute;
    left: 50%;
    top: 50%;
    padding: 8px 12px;
    border-radius: 5px;
    background: var(--lamp);
    color: var(--on);
    opacity: 0;
    translate: -50% 0;
    transition: opacity 0.15s, translate 0.35s var(--spring);
  }
  .thing:hover .go,
  .thing:focus-visible .go {
    opacity: 1;
    translate: -50% -50%;
  }
  .under {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-top: 32px;
    pointer-events: none;
  }
  .under :global(.b),
  .pick {
    pointer-events: auto;
  }
  .say {
    max-width: 440px;
  }
  .say p {
    margin-bottom: 18px;
    text-wrap: pretty;
  }
  .pick {
    padding: 4px;
    border-radius: 8px;
    background: var(--bar);
    backdrop-filter: blur(30px);
  }
  @media (min-width: 761px) and (max-aspect-ratio: 1/1) {
    .thing {
      bottom: 24svh;
      width: 74vw;
    }
  }
  @media (max-width: 760px) {
    .hero {
      padding-top: 104px;
    }
    h1 {
      font-size: min(19vw, 13svh);
      line-height: 0.9;
    }
    .thing {
      right: -14vw;
      bottom: 138px;
      width: min(92vw, 47svh);
    }
    .under {
      flex-direction: column-reverse;
      align-items: stretch;
      gap: 16px;
    }
    .pick {
      align-self: center;
    }
  }
</style>
