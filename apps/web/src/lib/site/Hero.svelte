<script lang="ts" module>
  const TITLE = "Dark mode, but something happens to your page";
</script>

<script lang="ts">
  // the headline, and a real object that has landed in it. letters get out of its way, and out of the way of the pointer
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { effects, find } from "$lib/effects";
  import { melt, SETTLE, type Place } from "$lib/melt";
  import { portrait, type Pose } from "$lib/portrait.js";
  import { raise, type Quake } from "$lib/quake";
  import { WRITE } from "$lib/veil";
  import Button from "$lib/kit/Button.svelte";
  import { hold, reserve, turn } from "$themequake/core/queue.js";
  import { sow } from "$themequake/core/show.js";
  import { stage } from "$lib/stage.svelte";

  let { any }: { any: (ev: MouseEvent) => void } = $props();
  const words = TITLE.split(" ");
  const ID = "hammerfall";
  // it fills its canvas, with room left to turn in
  const FIT = { big: 1.24, up: 0.03, x: -0.015 };

  let box: HTMLElement;
  let head: HTMLElement;
  let thing: HTMLButtonElement;
  let canvas: HTMLCanvasElement;
  let fire: HTMLCanvasElement;
  let shade: HTMLCanvasElement;
  let there = $state(true);

  type Letter = Place & { el: HTMLElement; vx: number; vy: number; va: number; moved: boolean };
  let letters: Letter[] = [];
  let draw: ((pose?: Pose) => boolean) | null = null;
  let base: Pose & { yaw: number; pitch: number; roll: number } = { yaw: 0, pitch: 0, roll: 0 };
  let hot: Awaited<ReturnType<typeof melt>> = null;
  // the opening: the hammer falls onto the page from close by, and the page gives way under it like a sheet under a weight. what is printed on it is
  // pulled towards the place, the closer the further, and melts there
  const FALL = 0.52; // seconds in the air
  const PASS = 0.38; // when it goes through the sheet that lies over the page at first
  const GLOW = 4.6; // seconds until the last colour of the blow is gone
  let clock = -1; // seconds since it was thrown, -1 is not under way
  let glows = 0; // what is left of them. counted, because a pointer that plays with the headline keeps it warm much longer
  let opening = $state(false);
  let falling = $state(false);
  let hit: [number, number, number] = [0, 0, 1];
  let blow: [number, number, number] = [0, 0, 1]; // the middle of its head, and half as wide as that is
  let quake: Quake = null; // what goes on on that sheet
  let acting = $state(false);
  let able = false; // the hammer and the liquid are there
  let melts = false; // the liquid is there for this landing
  let solid = $state(false); // the hammer is drawn. until then a picture of it lies there
  let lying = $state(false); // and it does not come flying any more
  let mouse: [number, number] | null = null;
  let look = [0, 0];
  let frame = 0;
  let nth = 0; // how long the object has held still, in pictures
  let was = [9, 9, 9];
  let share = 1; // how much of the full size it is drawn in. a machine that can't keep up gets less

  function measure() {
    if (!box) return; // somebody has gone to another page meanwhile
    for (const l of letters) l.el.style.transform = l.el.style.left = l.el.style.top = "";
    const o = box.getBoundingClientRect();
    // the browser draws each of them from a whole dot on. here they also stand on one, so the liquid's picture of them is the same to the dot
    const dot = devicePixelRatio % 1 ? 1 / devicePixelRatio : 1;
    const off = (v: number) => Math.round(v / dot) * dot - v;
    const at = letters.map((l) => l.el.getBoundingClientRect());
    letters.forEach((l, i) => ((l.el.style.left = `${off(at[i]!.left - o.left)}px`), (l.el.style.top = `${off(at[i]!.top - o.top)}px`)));
    for (const l of letters) {
      const r = l.el.getBoundingClientRect();
      l.x = r.left - o.left + r.width / 2;
      l.y = r.top - o.top + r.height / 2;
      l.ox = -r.width / 2;
    }
    if (hot) {
      const h = head.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(head).fontSize);
      // the line the letters stand on, asked from the browser, because each one rounds it in its own way
      const foot = document.createElement("b");
      foot.style.cssText = "display:inline-block;width:0;height:0";
      letters[0]!.el.append(foot);
      const low = foot.getBoundingClientRect().bottom - o.top - letters[0]!.y;
      foot.remove();
      for (const l of letters) l.oy = low;
      hot.resize(o.width, Math.round(Math.min(o.height, h.bottom - o.top + em * 0.9)), em, Math.min(devicePixelRatio, o.width < 600 ? 3 : 2) * share);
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
    blow = [t.left - o.left + t.width * 0.57, t.top - o.top + t.height * 0.28, t.width * 0.45];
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
    lean(hit[0], hit[1], hit[2], hit[2] * 0.13);
    if (mouse) lean(mouse[0], mouse[1], 190, 46);
    return [x, y, a];
  }
  // with nobody pointing, an ember walks along the headline once by itself and then lets it rest
  let quiet = 0;
  let along = 0;
  let walks = 0;
  function walk(sec: number): boolean {
    if (!hot || !lit || clock >= 0 || walks > 0) return false;
    quiet += sec;
    if (quiet < 3.2) return true;
    const from = along;
    along += sec * 5.2;
    const spot = (k: number) => {
      const a = letters[Math.min(letters.length - 1, Math.floor(k))]!;
      const b = letters[Math.min(letters.length - 1, Math.floor(k) + 1)]!;
      // at the end of a line it starts at the next one
      const f = Math.abs(a.y - b.y) > 20 ? 0 : k % 1;
      return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f + Math.sin(k * 0.9) * hit[2] * 0.06];
    };
    const [p, q] = [spot(from), spot(along)];
    if (Math.abs(p[1]! - q[1]!) < 40) hot.heat(p[0]!, p[1]!, q[0]!, q[1]!, { r: 46, hot: Math.min(0.2, sec * 3.4), push: [(q[0]! - p[0]!) * 5, Math.sin(along * 1.7) * 70] });
    if (along >= letters.length) (along = 0), (quiet = -2.5), walks++;
    return true;
  }
  const thrown = (t: number) => {
    const u = Math.min(1, t / FALL);
    return 1 - u * (0.35 + 0.65 * u); // it only gets faster
  };
  function start() {
    melts = !!hot;
    // they stand where they will stand afterwards, so the blow moves nothing out of its place
    for (const l of letters) ([l.dx, l.dy, l.a] = rest(l)), (l.vx = l.vy = l.va = 0), put(l);
    [clock, opening, falling] = [0, true, true];
    fly();
    thing.style.visibility = "";
    wake();
  }
  /** Everything where it will lie, now. */
  function land() {
    lying = true;
    head.style.opacity = "";
    hot?.level();
    // the far letters stay dark, so no ember walks along the line after this either
    if (clock >= 0) walks = 1;
    [clock, opening, falling] = [-1, false, false];
    thing.style.transform = shade.style.opacity = "";
    thing.style.visibility = "";
  }
  // where the hammer is at this moment, and how it is turned
  function fly(): [number, number, number] {
    const k = thrown(clock);
    const a = clock - FALL;
    // it strikes, springs back a little and lies still
    const ring = a > 0 && a < 0.9 ? Math.exp(-a * 7.5) * (1 - a / 0.9) : 0;
    const big = 1 + k * 2.1 - ring * 0.07 * Math.cos(a * 27);
    // it comes from right in front of the sheet, and through the middle of the name
    const [x, y] = [-k * 1.25, -k * 0.55 - k ** 4 * 2.6];
    thing.style.transform = k || ring ? `translate(${(x * 100).toFixed(2)}%,${(y * 100).toFixed(2)}%) scale(${big.toFixed(4)})` : "";
    // its shadow is far off while it is, and comes in under it
    shade.style.opacity = k ? `calc(var(--deep) * ${((1 - k) ** 5).toFixed(3)})` : "";
    return [k * 1.1, -k * 0.5, k * 5 + ring * 0.13 * Math.sin(a * 27)];
  }
  // the sheet, and the heat that runs out into it from under the hammer. both know only the place and how far away something is
  function sink(t: number) {
    if (!hot || !melts) return;
    const [x, y, wide] = blow;
    // these letters are drawn by the liquid's canvas for as long as the sheet moves
    head.style.opacity = "0";
    hot.press(x, y, wide, t);
    if (t > 0.34) return;
    glows = GLOW;
    hot.heat(x, y, x, y, { r: wide * (0.6 + 0.26 * Math.min(1, t / 0.28)), hot: 1.8, top: 0.86, over: true, push: [0, -wide * 0.05] });
  }

  // the sheet over the page, on which the name comes up. see quake.ts
  async function cover() {
    const veil = window.veil;
    if (!veil?.up) return;
    quake = await raise(veil, `300 $ ${getComputedStyle(head).fontFamily}`, "/page/plume.webp").catch(() => null);
    if (!quake) veil.open();
  }
  function act() {
    // the line is written to its end first
    const go = () => {
      if (!box || !quake) return;
      if (!window.veil!.up) return quake.free(), void (quake = null);
      if (window.veil!.t < WRITE + 0.1) return void requestAnimationFrame(go);
      acting = true;
      const lie = () => clock < 0 && (land(), wake());
      quake.begin({
        ready: () => able,
        // the liquid may still be on its way. the letters only give way to the blow then
        thrown: () => !!draw && there && (start(), true),
        broken: lie,
        skipped: lie,
        gone: () => ((acting = false), (quake = null)),
      });
    };
    go();
  }
  const moving = () => !!quake?.busy || clock >= 0 || glows > 0;

  // somebody who has gone down to the effects is not waiting for any of this
  const near = (rank: number) => (seen && scrollY < innerHeight * 0.35 ? (window.veil?.up && !moving() ? 0 : rank) : 4);
  async function bring() {
    const model = (await import("$themequake/models/hammer.js")).default as { show?: Pose };
    if (!box) return;
    const first = portrait(canvas, model);
    await first.ready(FIT, () => near(1));
    await first.ready({ ...FIT, nth: 0 }, () => near(1));
    if (!box) return;
    draw = first;
    base = { yaw: 0, pitch: 0, roll: 0, ...model.show };
    if (!draw(FIT)) return void (there = false);
    // its shadow is its own outline, taken once. the softness is a still picture, so it costs nothing while you scroll
    const c = shade.getContext("2d")!;
    c.drawImage(canvas, 0, 0, shade.width, shade.height);
    c.globalCompositeOperation = "source-in";
    c.fillRect(0, 0, shade.width, shade.height);
  }

  // everything a little further. a slow machine gets fewer pictures of the same movement, not a slower movement
  function move(sec: number): boolean {
    let busy = walk(sec);
    let tilt: [number, number, number] = [0, 0, 0];
    if (clock >= 0) {
      busy = true;
      // a late picture holds the movement up a little. it never jumps
      const dt = Math.min(sec, 1 / 24);
      const before = clock;
      clock += dt;
      tilt = fly();
      if (acting && clock < PASS + 0.05) {
        const t = thing.getBoundingClientRect();
        // the middle of its head, which goes round the middle of the picture as it turns
        const [c, s] = [Math.cos(tilt[2]), Math.sin(tilt[2])];
        const at = [t.left + t.width * (0.5 + 0.07 * c - 0.22 * s), t.top + t.height * (0.5 - 0.07 * s - 0.22 * c)] as const;
        quake?.shade(...at, 0.5 * (clock / PASS) ** 3);
        if (clock >= PASS) quake?.strike(...at);
      }
      if (before < FALL && clock >= FALL) {
        falling = false;
        if (!melts) for (const l of letters) {
          const [ex, ey] = [l.x - blow[0], l.y - blow[1]];
          const k = Math.exp(-Math.hypot(ex, ey) / blow[2]) * 1500;
          (l.vx -= (ex / (Math.hypot(ex, ey) || 1)) * k), (l.vy -= (ey / (Math.hypot(ex, ey) || 1)) * k * 0.6), (l.va += (ex > 0 ? 1 : -1) * k * 0.004);
        }
        // pressed while it was in the air: now it is there
        if (asked) go(asked), (asked = null);
      }
      if (clock >= FALL + SETTLE) land();
      else if (clock >= FALL) sink(clock - FALL);
    }
    for (let left = sec; left > 0.0005; left -= 1 / 90) if (step(Math.min(left, 1 / 90))) busy = true;
    for (const l of letters) if (l.moved) put(l), (l.moved = false);
    flowing = lit && !!hot?.draw(sec, last / 1000, document.documentElement.classList.contains("dark"));
    glows = flowing ? glows - sec : 0;
    if (flowing) busy = true;
    if (!draw) return busy;
    const to = mouse ? [(mouse[0] - hit[0]) / innerWidth, (mouse[1] - hit[1]) / innerHeight] : [0, 0];
    look = look.map((v, i) => v + (to[i]! - v) * (1 - Math.exp(-sec * 5)));
    const pose = [base.yaw + look[0]! * 1.5 + tilt[0], base.pitch + look[1]! * 0.9 + tilt[1], base.roll + tilt[2]];
    if (pose.some((v, i) => Math.abs(v - was[i]!) > 0.0012)) (nth = 0), (was = pose);
    if (nth > 23) return busy;
    draw({ yaw: was[0], pitch: was[1], roll: was[2], ...FIT, j: base.j, nth: nth++ });
    solid = true;
    return true;
  }
  function step(dt: number): boolean {
    let busy = false;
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
  let lit = true; // the headline itself is on the screen
  let last = 0;
  let slow = 0;
  let flowing = false;
  function tick(ms: number) {
    frame = 0;
    const real = ms - last;
    last = ms;
    if (!seen || (sliding && clock < 0)) return;
    const free = !stage.running && !stage.held;
    // late while the hammer turns or the liquid flows. a new size empties a canvas, so it is set right before it is drawn again
    slow = free && real > 26 && (nth < 2 || flowing) ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 14 && share > 0.5) (share *= 0.7), (slow = 0), measure();
    if (free && !move(Math.min(real / 1000, 0.25))) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }
  // the liquid comes once the page is there, and the headline does not need it
  async function kindle() {
    if (calm()) return;
    await document.fonts.ready;
    await turn(() => {}, () => near(1)); // a quiet moment
    if (!box) return;
    hot = await melt(fire, letters, `300 $ ${getComputedStyle(head).fontFamily}`, "/page/plume.webp", () => near(1)).catch(() => null);
    measure();
  }
  // it only runs while something moves, and never while the page scrolls
  let sliding = 0;
  const slide = () => {
    clearTimeout(sliding);
    sliding = window.setTimeout(() => ((sliding = 0), seen && wake()), 160);
  };
  function wake() {
    if (!box || frame || (sliding && clock < 0) || calm()) return;
    const now = performance.now();
    // after a long rest the machine may be free again
    if (share < 1 && now - last > 20000) (share = Math.min(1, share / 0.7)), requestAnimationFrame(measure);
    last = now;
    frame = requestAnimationFrame(tick);
  }

  onMount(() => {
    letters = [...head.querySelectorAll<HTMLElement>("i")].map((el) => ({ el, x: 0, y: 0, dx: 0, dy: 0, a: 0, vx: 0, vy: 0, va: 0, moved: false, ch: el.textContent!, ox: 0, oy: 0 }));
    const size = new ResizeObserver(measure);
    document.fonts.ready.then(() => (measure(), size.observe(box)));
    const eye = new IntersectionObserver(([x]) => ((seen = x!.isIntersecting), seen && wake()));
    eye.observe(box);
    const top = new IntersectionObserver(([x]) => ((lit = x!.isIntersecting), lit && wake()));
    top.observe(head);
    // nothing else is set up from the moment it sets off until the colours are gone. a press goes ahead of this
    const go = hold(() => seen && moving());
    // and nothing that can wait goes before it
    let due = true;
    const wait = reserve(() => due);
    // it is only thrown once the letters can melt as well, so nothing is left to get ready on the way
    const shown = () => !(calm() || taken || !draw || near(1) > 1);
    // once the sheet has opened by itself, or for somebody who went on, the hammer has long been lying there
    const veil = window.veil;
    if (veil?.up) veil.opened = land;
    else land();
    // the quake comes before everything else. what follows it is got ready while the name stands
    const first = cover();
    first.then(() => (box ? quake && act() : quake?.free()));
    first
      .then(() => Promise.all([quake?.more(() => near(1)), bring().then(measure), kindle()]))
      // the one that lies there is the one that gets pressed first, maybe while the colours still flow and nothing else may be got ready
      .then(() => (box && shown() ? (hot?.ready(getComputedStyle(head).color), Promise.race([sow(find(ID)!.fx() as { fx: unknown }).catch(() => {}), new Promise((ok) => setTimeout(ok, 300))])) : undefined))
      .then(() => {
        able = true;
        if (box && !quake) land();
      }, () => (there = false))
      .finally(() => (due = false));
    return () => {
      if (acting) quake?.end();
      else quake?.free();
      window.veil?.done();
      go();
      wait();
      cancelAnimationFrame(frame);
      clearTimeout(sliding);
      size.disconnect();
      eye.disconnect();
      top.disconnect();
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  });
  // a page that has only just changed is left alone for a moment
  let still = 0;
  const aim = (ev: PointerEvent) => {
    // the page sliding away under a still pointer also counts as a move, but of no distance
    if (ev.pointerType !== "mouse" || !(ev.movementX || ev.movementY) || performance.now() < still) return;
    const o = box.getBoundingClientRect();
    const at: [number, number] = [ev.clientX - o.left, ev.clientY - o.top];
    const by = mouse ? [at[0] - mouse[0], at[1] - mouse[1]] : [0, 0];
    const far = Math.hypot(by[0]!, by[1]!);
    if (mouse && far < 400) hot?.heat(mouse[0], mouse[1], at[0], at[1], { r: 52, hot: Math.min(0.34, 0.05 + far * 0.012), push: [by[0]! * 9, by[1]! * 9] });
    mouse = at;
    quiet = along = 0;
    wake();
  };
  // the hammer that hits the page is this one. it is picked up as the effect begins, and comes to rest again while the
  // glass still falls. where it is depends only on how far the effect is, so it is home when the effect ends and nothing follows
  const swung = $derived(stage.id === ID && (stage.running || stage.held));
  const away = $derived.by(() => {
    if (!swung) return null;
    const far = stage.far;
    if (far < 0.16) return [1, (far / 0.16) ** 2.6];
    return far < 0.67 ? [0, 1] : [-1, (1 - Math.min(1, (far - 0.67) / 0.29)) ** 3];
  });
  const taken = $derived(stage.running || stage.held);
  $effect.pre(() => {
    if (!taken) return;
    hot?.out();
    glows = 0;
    if (clock >= 0) land();
    // whatever was still warm cools down, and no ember starts on a page that has only just come to rest
    return () => ((walks = 1), (mouse = null), (still = performance.now() + 1400), wake());
  });
  // in the air it cannot be caught. a press on it, or on where it will lie, counts once it has landed
  type Spot = { detail: number; clientX: number; clientY: number };
  let asked: Spot | null = null;
  let sooner = false;
  const go = (at: Spot) => void stage.show(ID, { currentTarget: thing, detail: at.detail, clientX: at.clientX, clientY: at.clientY } as unknown as MouseEvent);
  const toss = (ev: MouseEvent) => {
    const at = { detail: ev.detail, clientX: ev.clientX, clientY: ev.clientY };
    if (falling) asked = at;
    else go(at);
  };
  // asked of the whole window, because on its way down it passes in front of more than this section
  const reach = (ev: PointerEvent) => {
    sooner = false;
    if (!falling || (ev.target as Element).closest?.("a, button, input, select, textarea, label")) return;
    const [o, t] = [box.getBoundingClientRect(), thing.getBoundingClientRect()];
    const on = (x: number, y: number, far: number) => Math.hypot(ev.clientX - x, ev.clientY - y) < far;
    sooner = on(o.left + hit[0], o.top + hit[1], hit[2] * 0.6) || on(t.left + t.width / 2, t.top + t.height / 2, t.width * 0.45);
  };
  const click = (ev: MouseEvent) => {
    if (sooner && !thing.contains(ev.target as Node)) toss(ev);
    sooner = false;
  };
  const press = (ev: PointerEvent) => {
    if (sooner || thing.contains(ev.target as Node)) return;
    const o = box.getBoundingClientRect();
    const [x, y] = [ev.clientX - o.left, ev.clientY - o.top];
    hot?.heat(x, y, x, y, { r: 84, hot: 0.9, burst: 620 });
    wake();
  };
  const leave = () => ((mouse = null), wake());
</script>

<svelte:window onscroll={slide} onpointerdowncapture={reach} onclick={click} />
<section class="hero" class:swung class:opening class:falling class:acting={acting && !lying} role="presentation" bind:this={box} onpointerdown={press} onpointermove={aim} onpointerleave={leave}>
  <h1 class="serif" bind:this={head} aria-label={TITLE}>
    {#each words as w}<span aria-hidden="true">{#each w as c}<i>{c}</i>{/each}</span>{" "}{/each}
  </h1>
  <canvas class="fire" bind:this={fire} aria-hidden="true"></canvas>
  <button class="thing" class:still={!solid} data-themequake={stage.id === ID ? "" : undefined} class:gone={!there} class:up={away && !away[0]} style:translate={away && `${away[0]! * away[1]! * 22}vw ${-away[1]! * 130}svh`} style:rotate={away && `${away[0]! * away[1]! * 70}deg`} style:--low={away ? 1 - away[1]! : 1} style:visibility="hidden" bind:this={thing} onpointerenter={() => stage.near(stage.e)} onclick={toss} aria-label="Throw the hammer at this page">
    <canvas class="shade" bind:this={shade} width="96" height="96"></canvas>
    <canvas bind:this={canvas} width="760" height="760"></canvas>
    <span class="go">Throw it</span>
  </button>
  <div class="under">
    <div class="say">
      <p class="serif">{effects.length} ways to go from light to dark. Press any of them: it happens to this very page, and the code is yours to copy.</p>
      <Button kind="main" size="l" icon="dice" onclick={any}>Surprise me</Button>
    </div>
  </div>
</section>

<style>
  .hero {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: max(100svh, 600px);
    margin: 0 calc(var(--edge) * -1);
    padding: clamp(84px, 13svh, 150px) var(--edge) clamp(16px, 4svh, 44px);
    overflow: hidden;
  }
  h1 {
    /* the longest line, "something happens", reaches from edge to edge. on a low screen the height decides */
    font-size: min((100vw - 50px) / 7.5, 22svh);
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
    position: relative;
    display: inline-block;
    font-style: normal;
    will-change: transform;
  }
  .fire {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    pointer-events: none;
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
    --deep: 0.34;
    opacity: calc(var(--deep) * var(--low, 1) * var(--low, 1));
    translate: -3% 7%;
    filter: blur(20px);
  }
  :global(.dark) .shade {
    --deep: 0.75;
  }
  /* until it is drawn, its picture is there (tools/header/hammer.mjs) */
  .still canvas {
    background: url("/page/hammer.webp") center / 100% 100% no-repeat;
  }
  .still .shade {
    filter: brightness(0) blur(20px);
  }
  /* in front of the sheet it is about to break */
  .acting .thing {
    z-index: 101;
  }
  /* in front of the effect while it plays */
  .swung .thing {
    z-index: 2147483090;
    pointer-events: none;
  }
  .falling .thing {
    pointer-events: none;
  }
  .swung .go,
  .opening .go,
  .up {
    visibility: hidden !important;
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
    max-width: 520px;
  }
  .say p {
    margin-bottom: 22px;
    font-size: clamp(21px, 1.75vw, 26px);
    line-height: 1.22;
    letter-spacing: -0.02em;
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
      bottom: 176px;
      width: min(66vw, 38svh);
    }
    .under {
      flex-direction: column-reverse;
      align-items: stretch;
      gap: 16px;
    }
  }
</style>
