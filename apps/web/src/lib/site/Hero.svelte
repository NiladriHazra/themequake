<script lang="ts">
  // the headline goes from day to night and back, and every time something else does it. the picture under each effect is drawn from the real h1, letter by letter
  import { onMount } from "svelte";
  import { playing, scene, type Box, type Film } from "$afterdark/index.js";
  import { calm } from "$afterdark/core/page.js";
  import { picture, stage as glass } from "$afterdark/core/gl.js";
  import { surfaces } from "$afterdark/core/words.js";
  import { find } from "$lib/effects";
  import { stage } from "$lib/stage.svelte";

  let { onact }: { onact: (id: string) => void } = $props();
  const DAY = ["#ffc71f", "#0b0e1a"] as const;
  const NIGHT = ["#0b0e1a", "#fff3d0"] as const;
  const order = ["symbiote", "hammerfall", "zip", "event-horizon", "tablecloth", "nine-lives", "liquid-eclipse", "deadweight", "heat-vision", "night-shift", "downpour", "departures"];
  let box: HTMLDivElement;
  let head: HTMLHeadingElement;
  let canvas: HTMLCanvasElement;
  let up = $state(false);

  type Pics = { tex: WebGLTexture[]; rgb: number[][]; w: number; h: number; dpr: number; words: unknown };
  function draw(): Pics {
    const b = box.getBoundingClientRect();
    const dpr = Math.min(1.5, devicePixelRatio);
    const boxes: Box[] = [];
    const pics = [DAY, NIGHT].map(([bg, ink], n) => {
      const c = document.createElement("canvas");
      c.width = Math.round(b.width * dpr);
      c.height = Math.round(b.height * dpr);
      const x = c.getContext("2d")!;
      x.scale(dpr, dpr);
      x.fillStyle = bg;
      x.fillRect(0, 0, b.width, b.height);
      const size = parseFloat(getComputedStyle(head).fontSize);
      x.font = `800 expanded ${size}px "Mona Sans"`;
      x.fillStyle = ink;
      const m = x.measureText("H");
      const walk = document.createTreeWalker(head, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const s = node.nodeValue ?? "";
        for (let i = 0; i < s.length; i++) {
          if (!s[i]!.trim()) continue;
          const r = document.createRange();
          r.setStart(node, i);
          r.setEnd(node, i + 1);
          const q = r.getBoundingClientRect();
          const mid = q.y - b.y + q.height / 2;
          const base = mid + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
          x.fillText(s[i]!, q.x - b.x, base);
          if (!n) boxes.push({ x: q.x - b.x + q.width / 2, y: base - size * 0.32, hx: q.width / 2, hy: size * 0.52, ink: true, round: 0, size });
        }
      }
      return c;
    });
    const { gl } = glass();
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    canvas.width = pics[0]!.width;
    canvas.height = pics[0]!.height;
    return { tex: pics.map((c) => picture(gl, c)), rgb: [rgb(DAY[0]), rgb(NIGHT[0])], w: b.width, h: b.height, dpr, words: surfaces(boxes, pics as [HTMLCanvasElement, HTMLCanvasElement], b.width, b.height) };
  }

  onMount(() => {
    if (calm()) return;
    let gone = false;
    let seen = true;
    let pics: Pics | null = null;
    let now: Film | null = null;
    let next: { film: Film; id: string } | null = null;
    let making = false;
    let failed = 0;
    let night = document.documentElement.classList.contains("dark");
    let i = 0;
    let t = 0;
    let wait = 0.7;
    let id = 0;
    const clear = () => {
      now?.free();
      next?.film.free();
      now = next = null;
      pics?.tex.forEach((x) => glass().gl.deleteTexture(x));
      pics = null;
    };
    async function make() {
      making = true;
      const name = order[i % order.length]!;
      try {
        await document.fonts.load('800 expanded 100px "Mona Sans"');
        pics ||= draw();
        const on = pics;
        const made = find(name)!.fx();
        const film = await scene(made.fx, made.opts, { ...on, origin: [on.w * (i % 2 ? 0.8 : 0.93), on.h * (i % 3 ? 0.14 : 0.5)], toDark: !night, loose: true } as unknown as Parameters<typeof scene>[2]);
        if (gone || pics !== on) film.free();
        else next = { film, id: name };
        i++;
      } catch (e) {
        failed++;
        i++;
        console.warn("[afterdark]", name, e);
      }
      making = false;
    }
    let last = performance.now();
    const tick = (at: number) => {
      if (gone) return;
      id = requestAnimationFrame(tick);
      const dt = Math.min(0.034, (at - last) / 1000);
      last = at;
      if (!seen || document.hidden || playing() || stage.held || stage.running) return;
      if (!now && !next && !making && failed < 3) make();
      if (!now) {
        wait -= dt;
        if (wait > 0 || !next) return;
        now = next.film;
        onact(next.id);
        t = 0;
        next = null;
      }
      const seconds = find(order[(i - 1) % order.length]!)!.fx.seconds;
      t = Math.min(1, t + dt / seconds);
      const c = canvas.getContext("2d");
      now(t);
      if (c) now.onto(c);
      up = true;
      if (t === 1) {
        now.free();
        now = null;
        night = !night;
        wait = 1.3;
      }
    };
    id = requestAnimationFrame(tick);
    const eye = new IntersectionObserver(([x]) => (seen = !!x?.isIntersecting));
    eye.observe(box);
    let was = "";
    const size = new ResizeObserver(() => {
      const is = `${box.clientWidth}x${box.clientHeight}`;
      if (was && was !== is) (clear(), (up = false), (night = document.documentElement.classList.contains("dark")), (wait = 0.7));
      was = is;
    });
    size.observe(box);
    return () => {
      gone = true;
      cancelAnimationFrame(id);
      eye.disconnect();
      size.disconnect();
      clear();
    };
  });
</script>

<div class="hero" bind:this={box}>
  <h1 class="show" bind:this={head}>Dark mode with a body count</h1>
  <canvas bind:this={canvas} class:up aria-hidden="true"></canvas>
</div>

<style>
  .hero {
    position: relative;
    display: flex;
    align-items: flex-end;
    height: min(66svh, 58vw);
    min-height: 330px;
    margin: 0 12px;
    padding: 0 calc(var(--edge) - 12px) clamp(20px, 2.4vw, 40px);
    border-radius: clamp(22px, 2.4vw, 36px);
    background: #ffc71f;
    color: #0b0e1a;
    overflow: hidden;
  }
  :global(.dark) .hero {
    background: #0b0e1a;
    color: #fff3d0;
    box-shadow: 0 0 0 1px var(--line);
  }
  h1 {
    font-size: min(11.6vw, 24svh);
    line-height: 0.86;
    letter-spacing: -0.06em;
    margin-left: -0.05em;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    visibility: hidden;
  }
  .up {
    visibility: visible;
  }
  @media (max-width: 760px) {
    .hero {
      height: 56svh;
      padding-bottom: 22px;
    }
    h1 {
      font-size: 17.4vw;
      line-height: 0.88;
    }
  }
</style>
