<script lang="ts" module>
  const TITLE = "Dark mode, but something happens to your page";
</script>

<script lang="ts">
  // the headline, and a real object that has landed in it. letters get out of its way, and out of the way of the pointer
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { portrait, type Pose } from "$lib/portrait.js";
  import Button from "$lib/kit/Button.svelte";
  import { stage } from "$lib/stage.svelte";

  let { any }: { any: (ev: MouseEvent) => void } = $props();
  const words = TITLE.split(" ");
  const ID = "hammerfall";
  // it fills its canvas, with room left to turn in
  const FIT = { big: 1.3, up: 0.015, x: -0.02 };

  let box: HTMLElement;
  let head: HTMLElement;
  let thing: HTMLButtonElement;
  let canvas: HTMLCanvasElement;
  let shade: HTMLCanvasElement;
  let there = $state(true);

  type Letter = { el: HTMLElement; x: number; y: number; dx: number; dy: number; a: number; vx: number; vy: number; va: number; moved: boolean };
  let letters: Letter[] = [];
  let draw: ((pose?: Pose) => boolean) | null = null;
  let base: Pose & { yaw: number; pitch: number; roll: number } = { yaw: 0, pitch: 0, roll: 0 };
  let drop = 0; // 1 is out of sight above, 0 is landed
  let fall = false;
  let hit: [number, number, number] = [0, 0, 1];
  let mouse: [number, number] | null = null;
  let look = [0, 0];
  let frame = 0;
  let nth = 0; // how long the object has held still, in pictures
  let was = [9, 9, 9];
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
    const dots = Math.round(Math.min(1400, t.width * Math.max(devicePixelRatio, 1.5)) * share);
    if (Math.abs(canvas.width - dots) > 8) (canvas.width = canvas.height = dots), (nth = 0);
    hit = [t.left - o.left + t.width / 2, t.top - o.top + t.height / 2, t.width * 0.86];
    for (const l of letters) put(l);
    wake();
  }
  const put = (l: Letter) => {
    l.el.style.transform = `translate(${l.dx.toFixed(2)}px,${l.dy.toFixed(2)}px) rotate(${l.a.toFixed(4)}rad)`;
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

  async function bring() {
    const model = (await import("$themequake/models/hammer.js")).default as { show?: Pose };
    draw = portrait(canvas, model);
    base = { yaw: 0, pitch: 0, roll: 0, ...model.show };
    if (!draw(FIT)) return void (there = false);
    // its shadow is its own outline, taken once. the softness is a still picture, so it costs nothing while you scroll
    const c = shade.getContext("2d")!;
    c.drawImage(canvas, 0, 0, shade.width, shade.height);
    c.globalCompositeOperation = "source-in";
    c.fillRect(0, 0, shade.width, shade.height);
    if (!calm()) (drop = 1), (fall = true);
    thing.style.visibility = "";
  }

  // everything a little further. a slow machine gets fewer pictures of the same movement, not a slower movement
  function move(sec: number): boolean {
    let busy = fall;
    for (let left = sec; left > 0.0005; left -= 1 / 90) if (step(Math.min(left, 1 / 90))) busy = true;
    for (const l of letters) if (l.moved) put(l), (l.moved = false);
    if (fall || drop) thing.style.transform = `translateY(${(-drop * 130).toFixed(2)}%)`;
    else if (thing.style.transform) thing.style.transform = "";
    if (!draw) return busy;
    const to = mouse ? [(mouse[0] - hit[0]) / innerWidth, (mouse[1] - hit[1]) / innerHeight] : [0, 0];
    look = look.map((v, i) => v + (to[i]! - v) * (1 - Math.exp(-sec * 5)));
    const pose = [base.yaw + look[0]! * 1.5, base.pitch + look[1]! * 0.9, base.roll - drop * 1.4];
    if (pose.some((v, i) => Math.abs(v - was[i]!) > 0.0012)) (nth = 0), (was = pose);
    if (nth > 23) return busy;
    draw({ yaw: was[0], pitch: was[1], roll: was[2], ...FIT, j: base.j, nth: nth++ });
    return true;
  }
  function step(dt: number): boolean {
    let busy = false;
    if (fall) {
      drop = Math.max(0, drop - dt * (0.6 + (1 - drop) * 7));
      if (!drop) (fall = false), slam();
    }
    for (const l of letters) {
      const [x, y, a] = rest(l);
      if (Math.abs(x - l.dx) + Math.abs(y - l.dy) + Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(a - l.a) * 90 + Math.abs(l.va) * 90 < 0.12) continue;
      busy = l.moved = true;
      l.vx += ((x - l.dx) * 190 - l.vx * 15) * dt;
      l.vy += ((y - l.dy) * 190 - l.vy * 15) * dt;
      l.va += ((a - l.a) * 190 - l.va * 15) * dt;
      l.dx += l.vx * dt;
      l.dy += l.vy * dt;
      l.a += l.va * dt;
    }
    return busy;
  }
  let seen = true;
  let last = 0;
  let slow = 0;
  function tick(ms: number) {
    frame = 0;
    const real = ms - last;
    last = ms;
    if (!seen) return;
    if (!stage.running && !stage.held && !move(Math.min(real / 1000, 0.25))) return;
    slow = real > 26 && nth < 2 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 14 && canvas.width > 300) (share *= 0.7), (canvas.width = canvas.height = Math.round(canvas.width * 0.7)), (slow = 0), (nth = 0);
    frame = requestAnimationFrame(tick);
  }
  // it only runs while something moves
  function wake() {
    if (frame || calm()) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  onMount(() => {
    letters = [...head.querySelectorAll<HTMLElement>("i")].map((el) => ({ el, x: 0, y: 0, dx: 0, dy: 0, a: 0, vx: 0, vy: 0, va: 0, moved: false }));
    const size = new ResizeObserver(measure);
    document.fonts.ready.then(() => (measure(), size.observe(box)));
    const eye = new IntersectionObserver(([x]) => ((seen = x!.isIntersecting), seen && wake()));
    eye.observe(box);
    bring()
      .then(measure)
      .catch(() => (there = false));
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      eye.disconnect();
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  });
  const aim = (ev: PointerEvent) => {
    if (ev.pointerType !== "mouse") return;
    const o = box.getBoundingClientRect();
    mouse = [ev.clientX - o.left, ev.clientY - o.top];
    wake();
  };
  const leave = () => ((mouse = null), wake());
</script>

<section class="hero" role="presentation" bind:this={box} onpointermove={aim} onpointerleave={leave}>
  <h1 class="serif" bind:this={head} aria-label={TITLE}>
    {#each words as w}<span aria-hidden="true">{#each w as c}<i>{c}</i>{/each}</span>{" "}{/each}
  </h1>
  <button class="thing" class:gone={!there} style:visibility="hidden" bind:this={thing} onpointerenter={() => stage.near(stage.e)} onclick={(ev) => stage.show(ID, ev)} aria-label="Throw the hammer at this page">
    <canvas class="shade" bind:this={shade} width="96" height="96"></canvas>
    <canvas bind:this={canvas} width="760" height="760"></canvas>
    <span class="go">Throw it</span>
  </button>
  <div class="under">
    <div class="say">
      <p>Theme switches that take your real page apart. Click anything with a picture, and it happens right here.</p>
      <Button kind="main" size="l" onclick={any}>Surprise me</Button>
    </div>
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
    right: 4vw;
    bottom: 2svh;
    width: min(38vw, 52svh);
    aspect-ratio: 1;
    will-change: transform;
    /* the label lights up instead, which says more than a box around the corners of a picture */
    outline: none;
  }
  .thing canvas {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
  }
  .thing .shade {
    position: absolute;
    inset: 0;
    opacity: 0.34;
    translate: -3% 7%;
    filter: blur(20px);
  }
  :global(.dark) .shade {
    opacity: 0.75;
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
  .thing:focus-visible .go {
    box-shadow: 0 0 0 2px var(--ground), 0 0 0 4px var(--ring);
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
  .under :global(.b) {
    pointer-events: auto;
  }
  .say {
    max-width: 440px;
  }
  .say p {
    margin-bottom: 18px;
    text-wrap: pretty;
  }
  @media (min-width: 761px) and (max-aspect-ratio: 1/1) {
    .thing {
      bottom: 20svh;
      width: 56vw;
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
      right: 2vw;
      bottom: 150px;
      width: min(66vw, 38svh);
    }
    .under {
      flex-direction: column-reverse;
      align-items: stretch;
      gap: 16px;
    }
  }
</style>
