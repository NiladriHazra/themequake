<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { replaceState } from "$app/navigation";
  import { playing, type Film, type Setting } from "$afterdark/index.js";
  import { code, flavours, type Flavour } from "$lib/code";
  import { effects, type Entry } from "$lib/effects";
  import { calm, film, sample } from "$lib/films";
  import { lights } from "$lib/lights.svelte";
  import { pageNames, type PageName } from "$lib/pages";
  import { presets } from "$lib/presets";
  import Code from "./Code.svelte";
  import Copy from "./Copy.svelte";
  import Field from "./Field.svelte";
  import Mark from "./Mark.svelte";
  import Tint from "./Tint.svelte";

  let { e }: { e: Entry } = $props();
  // the studio is made anew for each effect
  const fx = untrack(() => e.fx);
  const own = untrack(() => e.id);
  type Spot = [number, number];
  type Board = { id: "wide" | "phone"; name: string; x: number; y: number; w: number; h: number; canvas?: HTMLCanvasElement; films: Partial<Record<"dark" | "light", Film>>; px: number };
  const all: Board[] = [
    { id: "wide", name: "Desktop", x: 0, y: 0, w: 1280, h: 800, films: {}, px: 1 },
    { id: "phone", name: "Phone", x: 1370, y: -22, w: 390, h: 844, films: {}, px: 1 },
  ];

  let opts = $state<Record<string, Setting>>({ ...fx.defaults });
  let from = $state<Spot | null>(null);
  let page = $state<PageName>(untrack(() => e.page));
  let shown = $state<"both" | "wide" | "phone">("both");
  let toDark = $state(true);
  let t = $state(0);
  let running = $state(true);
  let loop = $state(true);
  let view = $state({ x: 0, y: 0, z: 0.5 });
  let tab = $state<"design" | "code">("design");
  let how = $state<Flavour>("html");
  let trouble = $state("");
  let button = $state<Record<string, Spot>>({});

  const boards = $derived(all.filter((b) => shown === "both" || b.id === shown));
  const text = $derived(code(e, opts, from, how));
  const long = $derived(fx.seconds / Number(opts.speed || 1));
  const list = $derived(Object.entries(fx.controls));
  const same = (set: Record<string, Setting>) => Object.keys(fx.defaults).every((k) => opts[k] === (set[k] ?? fx.defaults[k]));

  // --- looking around -------------------------------------------------------------------------------------------------
  let table: HTMLDivElement;
  let auto = true;
  function fitAll() {
    auto = true;
    const w = table.clientWidth;
    const h = table.clientHeight;
    const x0 = Math.min(...boards.map((b) => b.x));
    const y0 = Math.min(...boards.map((b) => b.y));
    const x1 = Math.max(...boards.map((b) => b.x + b.w));
    const y1 = Math.max(...boards.map((b) => b.y + b.h));
    const z = Math.min((w - 72) / (x1 - x0), (h - 84) / (y1 - y0), 1);
    view = { z, x: (w - (x0 + x1) * z) / 2, y: (h - (y0 + y1) * z) / 2 + 8 };
  }
  function zoom(by: number, at?: Spot) {
    auto = false;
    const [x, y] = at ?? [table.clientWidth / 2, table.clientHeight / 2];
    const z = Math.min(3, Math.max(0.1, view.z * by));
    view = { z, x: x - ((x - view.x) / view.z) * z, y: y - ((y - view.y) / view.z) * z };
  }
  function wheel(ev: WheelEvent) {
    ev.preventDefault();
    if (ev.ctrlKey || ev.metaKey) {
      const b = table.getBoundingClientRect();
      return zoom(Math.exp(-Math.max(-40, Math.min(40, ev.deltaY)) * 0.012), [ev.clientX - b.x, ev.clientY - b.y]);
    }
    auto = false;
    view = { ...view, x: view.x - ev.deltaX, y: view.y - ev.deltaY };
  }
  const hands = new Map<number, Spot>();
  let far = 0;
  let onBoard = false;
  function grab(ev: PointerEvent) {
    if (ev.button > 1) return;
    table.setPointerCapture(ev.pointerId);
    hands.set(ev.pointerId, [ev.clientX, ev.clientY]);
    far = 0;
    onBoard = !!(ev.target as Element).closest(".board");
  }
  function pull(ev: PointerEvent) {
    const was = hands.get(ev.pointerId);
    if (!was) return;
    const other = [...hands].find(([id]) => id !== ev.pointerId)?.[1];
    const is: Spot = [ev.clientX, ev.clientY];
    hands.set(ev.pointerId, is);
    const dx = is[0] - was[0];
    const dy = is[1] - was[1];
    far += Math.hypot(dx, dy);
    if (other) {
      const b = table.getBoundingClientRect();
      const gap = (p: Spot) => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1;
      zoom(gap(is) / gap(was), [(is[0] + other[0]) / 2 - b.x, (is[1] + other[1]) / 2 - b.y]);
    } else if (far > 4) {
      auto = false;
      view = { ...view, x: view.x + dx, y: view.y + dy };
    }
  }
  function drop(ev: PointerEvent) {
    if (hands.delete(ev.pointerId) && ev.type === "pointerup" && far <= 4 && onBoard) toggle();
  }

  // --- where it starts -------------------------------------------------------------------------------------------------
  const spot = (b: Board): Spot => from ?? button[b.id] ?? [0.9, 0.08];
  let held: Board | null = null;
  function carry(ev: PointerEvent) {
    if (!held?.canvas) return;
    const b = held.canvas.getBoundingClientRect();
    const near = (v: number) => +Math.min(1, Math.max(0, v)).toFixed(2);
    from = [near((ev.clientX - b.x) / b.width), near((ev.clientY - b.y) / b.height)];
    redo();
  }
  function nudge(ev: KeyboardEvent, b: Board) {
    const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key];
    if (!by) return;
    ev.preventDefault();
    ev.stopPropagation();
    const now = spot(b);
    from = [0, 1].map((i) => +Math.min(1, Math.max(0, (now[i] ?? 0) + (by[i] ?? 0) * 0.02)).toFixed(2)) as Spot;
    redo();
  }

  // --- films ------------------------------------------------------------------------------------------------------------
  let version = 0;
  let dirty = true;
  let building = false;
  let stripAt = 0;
  let gone = false;
  const side = () => (toDark ? "dark" : "light") as "dark" | "light";
  let stock: { side: "dark" | "light"; version: number } | null = null;

  const sharp = (b: Board) => {
    const px = Math.min(devicePixelRatio, 2) * view.z;
    // steps, so a small zoom does not redraw everything
    return b.id === "wide" ? ([0.25, 0.4, 0.6, 0.8, 1, 1.4].find((v) => v >= px * 0.92) ?? 1.4) : ([0.4, 0.7, 1, 1.5, 2].find((v) => v >= px * 0.92) ?? 2);
  };
  async function build() {
    const mine = version;
    const want = side();
    const set = $state.snapshot(opts) as Record<string, Setting>;
    const at = from && ([...from] as Spot);
    const here = page;
    const next = await Promise.all(boards.map(async (b) => {
      const px = sharp(b);
      const on = await sample(here, b.w, b.h, px);
      return { b, px, on, f: await film(fx(set), on, want === "dark", at) };
    }));
    if (gone) return next.forEach((n) => n.f.free());
    for (const { b, px, on, f } of next) {
      if (stock?.version !== mine) for (const k of ["dark", "light"] as const) (b.films[k]?.free(), delete b.films[k]);
      b.films[want]?.free();
      b.films[want] = f;
      b.px = px;
      button[b.id] = [on.button[0] / on.w, on.button[1] / on.h];
    }
    stock = { side: want, version: mine };
    dirty = true;
  }
  const lacking = () => stock?.version !== version || boards.some((b) => !b.films[side()]);

  let strip: HTMLCanvasElement;
  let ribbon: { film: Film; i: number; n: number } | null = null;
  const TW = 256;
  const TH = 160;
  async function cutStrip() {
    const n = Math.max(4, Math.round(strip.clientWidth / 84));
    const on = await sample(page, 1280, 800, TW / 1280);
    const f = await film(fx($state.snapshot(opts) as Record<string, Setting>), on, toDark, from && ([...from] as Spot));
    ribbon?.film.free();
    if (gone) return f.free();
    ribbon = { film: f, i: 0, n };
    if (strip.width !== n * TW) (strip.width = n * TW), (strip.height = TH);
  }
  const small = () => {
    const c = document.createElement("canvas");
    c.width = TW;
    c.height = TH;
    return c;
  };
  let scrap: HTMLCanvasElement | null = null;
  function snip() {
    if (!ribbon) return;
    scrap ||= small();
    const c = scrap.getContext("2d");
    const { film: f, i, n } = ribbon;
    f((i + 0.5) / n);
    if (c) {
      f.onto(c);
      strip.getContext("2d")?.drawImage(scrap, i * TW, 0);
    }
    if (++ribbon.i >= n) {
      f.free();
      ribbon = null;
    }
  }

  let rest = 0;
  function step(dt: number, now: number) {
    if (playing()) return;
    if (!building && lacking()) {
      building = true;
      build()
        .then(() => (trouble = ""))
        .catch((x) => {
          console.warn("[afterdark]", x);
          trouble = "This browser can't draw the preview. The code still works, and the theme still changes.";
          stock = { side: side(), version };
          gone = true;
        })
        .finally(() => (building = false));
    }
    if (running && stock) {
      if (rest > 0) {
        rest -= dt;
        if (rest <= 0) {
          toDark = !toDark;
          t = 0;
          stripAt = now + 250;
        }
      } else {
        t = Math.min(1, t + dt / long);
        if (t === 1) loop ? (rest = 0.8) : (running = false);
      }
      dirty = true;
    }
    if (stripAt && now > stripAt && !building && !ribbon) {
      stripAt = 0;
      building = true;
      cutStrip().catch(() => {}).finally(() => (building = false));
    }
    if (ribbon) snip();
    if (!dirty) return;
    dirty = false;
    for (const b of boards) {
      const c = b.canvas?.getContext("2d");
      const f = b.films[side()];
      if (!c || !f) continue;
      f(t, t * fx.seconds);
      f.onto(c);
    }
  }

  // --- changes ------------------------------------------------------------------------------------------------------------
  type Snap = { opts: Record<string, Setting>; from: Spot | null };
  const snap = (): Snap => ({ opts: $state.snapshot(opts) as Snap["opts"], from: from && ([...from] as Spot) });
  let past = $state.raw<Snap[]>([]);
  let ahead = $state.raw<Snap[]>([]);
  let last: Snap = snap();
  let settle = 0;
  /** Something changed: draw it again, and remember it once the hand is still. */
  function redo() {
    version++;
    stripAt = performance.now() + 320;
    clearTimeout(settle);
    settle = window.setTimeout(keep, 350);
  }
  function keep() {
    const is = snap();
    if (JSON.stringify(is) === JSON.stringify(last)) return;
    past = [...past.slice(-60), last];
    ahead = [];
    last = is;
    settled();
  }
  function settled() {
    lights.load(own, fx(snap().opts));
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(last.opts)) if (v !== fx.defaults[k]) q.set(k, String(v));
    if (last.from) q.set("at", last.from.join());
    replaceState(q.size ? `#${q}` : location.pathname, {});
  }
  function back(dir: -1 | 1) {
    keep();
    const pile = dir < 0 ? past : ahead;
    const to = pile.at(-1);
    if (!to) return;
    if (dir < 0) (past = past.slice(0, -1)), (ahead = [...ahead, last]);
    else (ahead = ahead.slice(0, -1)), (past = [...past, last]);
    last = to;
    opts = { ...to.opts };
    from = to.from;
    version++;
    stripAt = performance.now() + 200;
    settled();
  }
  const set = (key: string, v: Setting) => {
    opts[key] = v;
    redo();
  };
  function use(p: Record<string, Setting>) {
    opts = { ...fx.defaults, speed: opts.speed ?? 1, ...p };
    redo();
  }
  function dice() {
    const next = { ...opts };
    for (const [k, c] of list) {
      if (c.type === "color") {
        const h = Math.random() * 360;
        const x = document.createElement("canvas").getContext("2d");
        if (x) (x.fillStyle = `hsl(${h} ${55 + Math.random() * 45}% ${String(c.value) < "#4" ? 8 + Math.random() * 30 : 45 + Math.random() * 25}%)`), (next[k] = x.fillStyle);
      } else {
        const lo = c.min ?? 0;
        const hi = c.max ?? 1;
        const st = c.step ?? 0.01;
        // two rolls, so it leans to the middle
        next[k] = +(lo + Math.round(((hi - lo) * (Math.random() + Math.random())) / 2 / st) * st).toFixed(2);
      }
    }
    opts = next;
    redo();
    running = true;
    rest = 0;
    t = 0;
  }
  function toggle() {
    running = !running;
    if (running && t === 1 && !rest) t = 0;
  }
  function turnTo(dark: boolean) {
    toDark = dark;
    rest = 0;
    t = 0;
    running = true;
    stripAt = performance.now() + 200;
  }
  function choose(p: PageName) {
    page = p;
    version++;
    stripAt = performance.now() + 200;
  }
  function choice(s: typeof shown) {
    shown = s;
    version++;
    requestAnimationFrame(fitAll);
  }

  let line: HTMLDivElement;
  let scrubbing = false;
  function scrub(ev: PointerEvent) {
    const b = line.getBoundingClientRect();
    running = false;
    rest = 0;
    t = Math.min(1, Math.max(0, (ev.clientX - b.x) / b.width));
    dirty = true;
  }
  function keys(ev: KeyboardEvent) {
    const el = ev.target as HTMLElement;
    if (el.closest("input")) return;
    const cmd = ev.metaKey || ev.ctrlKey;
    if (cmd && ev.key.toLowerCase() === "z") (ev.preventDefault(), back(ev.shiftKey ? 1 : -1));
    else if (cmd) return;
    else if (ev.key === " " && !el.closest("button, a")) (ev.preventDefault(), toggle());
    else if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
      running = false;
      rest = 0;
      t = Math.min(1, Math.max(0, t + (ev.key === "ArrowRight" ? 1 : -1) * (ev.shiftKey ? 0.1 : 0.01)));
      dirty = true;
    } else if (ev.key === "1" && ev.shiftKey) fitAll();
    else if (ev.key === "+" || ev.key === "=") zoom(1.25);
    else if (ev.key === "-") zoom(0.8);
  }

  onMount(() => {
    if (location.hash.length > 1) {
      for (const [k, v] of new URLSearchParams(location.hash.slice(1))) {
        const c = k === "speed" ? { min: 0.25, max: 3 } : fx.controls[k];
        if (k === "at") {
          const p = v.split(",").map(Number);
          if (p.length === 2 && p.every((n) => n >= 0 && n <= 1)) from = p as Spot;
        } else if (c && "type" in c && c.type === "color") {
          if (/^#[0-9a-f]{6}$/i.test(v)) opts[k] = v;
        } else if (c && Number.isFinite(+v)) opts[k] = Math.min(c.max ?? 1, Math.max(c.min ?? 0, +v));
      }
      last = snap();
    }
    if (matchMedia("(max-width: 860px)").matches) shown = "phone";
    if (calm()) (running = false), (t = e.best);
    lights.load(e.id, fx(snap().opts));
    const stop = lights.start();
    const box = new ResizeObserver(() => auto && fitAll());
    box.observe(table);
    table.addEventListener("wheel", wheel, { passive: false });
    stripAt = 1;
    let id = 0;
    let was = performance.now();
    let zoomed = 0;
    const tick = (now: number) => {
      if (gone) return;
      const dt = Math.min(0.034, (now - was) / 1000);
      was = now;
      // sharper once a zoom has settled
      if (stock && !building && now > zoomed) {
        zoomed = now + 400;
        if (boards.some((b) => b.films[side()] && b.px !== sharp(b))) version++;
      }
      step(dt, now);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      gone = true;
      cancelAnimationFrame(id);
      clearTimeout(settle);
      box.disconnect();
      ribbon?.film.free();
      for (const b of all) Object.values(b.films).forEach((f) => f.free());
      stop();
    };
  });
</script>

<svelte:window onkeydown={keys} />

<div class="studio">
  <header>
    <a class="brand" href="/" aria-label="Afterdark home"><Mark /><span>Afterdark</span></a>
    <h1>{e.name}</h1>
    <div class="tools">
      <button class="icon" onclick={() => back(-1)} disabled={!past.length} aria-label="Undo"><svg viewBox="0 0 20 20"><path d="M7 4 3.5 7.5 7 11M4 7.500h8a4.2 4.2 0 0 1 0 8.500H8" /></svg></button>
      <button class="icon" onclick={() => back(1)} disabled={!ahead.length} aria-label="Redo"><svg viewBox="0 0 20 20"><path d="m13 4 3.5 3.500L13 11m3-3.500H8a4.2 4.2 0 0 0 0 8.500h4" /></svg></button>
      <button class="pill quiet" onclick={dice}>Surprise me</button>
      <button class="pill quiet real" data-switch>Try it<span>on this page</span></button>
      <Copy {text} label="Copy code" quiet={false} />
    </div>
  </header>

  <aside class="left">
    <h2>Effects</h2>
    <ul>
      {#each effects as x (x.id)}
        <li><a href="/studio/{x.id}" class:on={x.id === e.id} aria-current={x.id === e.id ? "page" : undefined} data-sveltekit-noscroll>{x.name}</a></li>
      {/each}
    </ul>
    <h2>Shown on</h2>
    <ul>
      {#each pageNames as p (p.id)}
        <li><button class:on={page === p.id} aria-pressed={page === p.id} onclick={() => choose(p.id)}>{p.name}</button></li>
      {/each}
    </ul>
  </aside>

  <!-- the same moves are on the zoom buttons and the keys -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="table" bind:this={table} onpointerdown={grab} onpointermove={pull} onpointerup={drop} onpointercancel={drop}>
    {#each boards as b (b.id)}
      <div class="board {b.id}" style="translate: {view.x + b.x * view.z}px {view.y + b.y * view.z}px; width: {b.w * view.z}px; height: {b.h * view.z}px">
        <span class="name">{b.name} <i>{b.w} × {b.h}</i></span>
        <canvas {@attach (el) => { b.canvas = el; dirty = true; }}></canvas>
        <button
          class="spot"
          class:own={!!from}
          style="left: {spot(b)[0] * 100}%; top: {spot(b)[1] * 100}%"
          aria-label="Where it starts on the {b.name}. Drag it, or use the arrow keys"
          onpointerdown={(ev) => { ev.stopPropagation(); ev.currentTarget.setPointerCapture(ev.pointerId); held = b; }}
          onpointermove={carry}
          onpointerup={() => (held = null)}
          onpointercancel={() => (held = null)}
          onkeydown={(ev) => nudge(ev, b)}
        ></button>
      </div>
    {/each}
    {#if trouble}<p class="trouble">{trouble}</p>{/if}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="zoom" onpointerdown={(ev) => ev.stopPropagation()}>
      <div class="frames" role="group" aria-label="Screens">
        {#each [["both", "Both"], ["wide", "Desktop"], ["phone", "Phone"]] as const as [id, name] (id)}
          <button class:on={shown === id} aria-pressed={shown === id} onclick={() => choice(id)}>{name}</button>
        {/each}
      </div>
      <button onclick={() => zoom(0.8)} aria-label="Zoom out">−</button>
      <button class="much" onclick={fitAll} aria-label="Fit to screen">{Math.round(view.z * 100)}%</button>
      <button onclick={() => zoom(1.25)} aria-label="Zoom in">+</button>
    </div>
  </div>

  <div class="time">
    <button class="play" onclick={toggle} aria-label={running ? "Pause" : "Play"}>
      <svg viewBox="0 0 20 20">{#if running}<path d="M5 4h3.500v12H5zM11.5 4H15v12h-3.500z" />{:else}<path d="M6 3.500v13L17 10z" />{/if}</svg>
    </button>
    <div class="ways">
      <div class="frames" role="group" aria-label="Direction">
        <button class:on={toDark} aria-pressed={toDark} onclick={() => turnTo(true)}>To dark</button>
        <button class:on={!toDark} aria-pressed={!toDark} onclick={() => turnTo(false)}>To light</button>
      </div>
      <button class="again" class:on={loop} aria-pressed={loop} onclick={() => (loop = !loop)}>{loop ? "Looping both ways" : "Plays once"}</button>
    </div>
    <div
      class="line"
      bind:this={line}
      role="slider"
      tabindex="0"
      aria-label="Moment"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(t * 100)}
      onpointerdown={(ev) => { line.setPointerCapture(ev.pointerId); scrubbing = true; scrub(ev); }}
      onpointermove={(ev) => scrubbing && scrub(ev)}
      onpointerup={() => (scrubbing = false)}
      onpointercancel={() => (scrubbing = false)}
    >
      <canvas bind:this={strip} width="4" height="4"></canvas>
      <span class="head" style:left="{t * 100}%"><b>{(t * long).toFixed(2)}</b></span>
    </div>
    <span class="length">{long.toFixed(1)} s</span>
  </div>

  <aside class="right">
    <div class="tabs" role="group" aria-label="Panel">
      <button class:on={tab === "design"} aria-pressed={tab === "design"} onclick={() => (tab = "design")}>Design</button>
      <button class:on={tab === "code"} aria-pressed={tab === "code"} onclick={() => (tab = "code")}>Code</button>
    </div>
    {#if tab === "design"}
      <p class="about">{e.line}</p>
      <div class="looks" role="group" aria-label="Looks">
        <button class:on={same({ speed: opts.speed ?? 1 })} onclick={() => use({})}>As made</button>
        {#each presets[e.id] ?? [] as p (p.name)}
          <button class:on={same({ ...p.set, speed: opts.speed ?? 1 })} onclick={() => use(p.set)}>{p.name}</button>
        {/each}
      </div>
      <div class="set">
        {#each list as [key, c] (key)}
          {#if c.type === "color"}
            <Tint label={c.label} value={String(opts[key])} onset={(v) => set(key, v)} />
          {:else}
            <Field label={c.label} value={Number(opts[key])} min={c.min ?? 0} max={c.max ?? 1} step={c.step ?? 0.01} made={Number(c.value)} onset={(v) => set(key, v)} />
          {/if}
        {/each}
      </div>
      <h2>Timing</h2>
      <div class="set"><Field label="Speed" value={Number(opts.speed)} min={0.25} max={3} step={0.05} made={1} onset={(v) => set("speed", v)} /></div>
      <h2>Starts from</h2>
      <div class="set">
        {#if from}
          <Field label="Across" value={from[0]} min={0} max={1} step={0.01} onset={(v) => { from = [v, from?.[1] ?? 0.5]; redo(); }} />
          <Field label="Down" value={from[1]} min={0} max={1} step={0.01} onset={(v) => { from = [from?.[0] ?? 0.5, v]; redo(); }} />
          <button class="plain" onclick={() => { from = null; redo(); }}>Back to the button</button>
        {:else}
          <p class="about">The button. Drag the ring on a screen to start it anywhere else.</p>
        {/if}
      </div>
    {:else}
      <div class="flav" role="group" aria-label="Framework">
        {#each flavours as f (f.id)}<button class:on={how === f.id} aria-pressed={how === f.id} onclick={() => (how = f.id)}>{f.name}</button>{/each}
      </div>
      <div class="code"><Code {text} /></div>
      <p class="about">Only what you changed is in there.</p>
      <a class="plain" href="/afterdark.zip" download>Download the library</a>
    {/if}
  </aside>
</div>

<style>
  .studio {
    display: grid;
    grid-template: 56px minmax(0, 1fr) auto / 188px minmax(0, 1fr) 300px;
    height: 100dvh;
    font-size: 13.500px;
    background: var(--sunk);
  }
  header {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    padding: 0 12px 0 18px;
    background: var(--raised);
    border-bottom: 1px solid var(--line);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 650;
    font-size: 16px;
    letter-spacing: -0.03em;
    justify-self: start;
  }
  h1 {
    font-size: 14.500px;
    letter-spacing: -0.015em;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 6px;
    justify-self: end;
  }
  .tools :global(.pill) {
    height: 34px;
    padding: 0 14px;
    border-radius: 10px;
  }
  .icon {
    width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    border-radius: 9px;
  }
  .icon:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .icon svg {
    width: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  aside {
    background: var(--raised);
    overflow: auto;
    grid-row: 2 / 4;
  }
  .left {
    grid-column: 1;
    border-right: 1px solid var(--line);
    padding: 6px 8px;
  }
  aside h2 {
    font-size: 13.500px;
    font-weight: 600;
    letter-spacing: -0.01em;
    padding: 14px 10px 6px;
  }
  .left li > * {
    display: block;
    width: 100%;
    text-align: left;
    padding: 6px 10px;
    border-radius: 8px;
    color: var(--muted);
    font-weight: 500;
  }
  .left li > :hover {
    color: var(--ink);
  }
  .left .on {
    background: var(--sunk);
    color: var(--ink);
  }

  .table {
    grid-area: 2 / 2;
    position: relative;
    overflow: hidden;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }
  .table:active {
    cursor: grabbing;
  }
  .board {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 0 0;
    cursor: pointer;
  }
  .board canvas {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--raised);
    border-radius: 3px;
    box-shadow: 0 10px 40px -14px #0000004d;
  }
  .name {
    position: absolute;
    bottom: 100%;
    left: 0;
    padding-bottom: 7px;
    font-size: 12.500px;
    font-weight: 550;
    white-space: nowrap;
  }
  .name i {
    font-style: normal;
    font-weight: 450;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    margin-left: 5px;
  }
  .spot {
    position: absolute;
    width: 32px;
    height: 32px;
    margin: -16px;
    border-radius: 50%;
    cursor: move;
    touch-action: none;
    background: radial-gradient(circle, #fff 0 3px, #0009 3.500px 4.500px, transparent 5px);
    box-shadow: inset 0 0 0 2px #fff, 0 0 0 1.500px #0008, inset 0 0 0 3.500px #0005;
    transition: scale 0.2s var(--ease);
  }
  .spot:hover,
  .spot.own {
    background: radial-gradient(circle, var(--lit) 0 4px, #0006 4.500px 5.500px, transparent 6px);
  }
  .spot:active {
    scale: 1.2;
  }
  .trouble {
    position: absolute;
    inset: 40% 20% auto;
    text-align: center;
    text-wrap: balance;
  }
  .zoom {
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: flex;
    align-items: center;
    background: var(--raised);
    border-radius: 11px;
    padding: 3px;
    cursor: default;
    box-shadow: 0 4px 18px -6px #00000040;
  }
  .zoom > button {
    min-width: 30px;
    height: 30px;
    font-weight: 550;
  }
  .much {
    width: 48px;
    font-variant-numeric: tabular-nums;
  }
  .frames {
    display: flex;
    background: var(--sunk);
    border-radius: 9px;
    padding: 2px;
  }
  .frames button {
    padding: 0 10px;
    height: 26px;
    border-radius: 7px;
    font-weight: 550;
    color: var(--muted);
    white-space: nowrap;
  }
  .frames .on {
    background: var(--raised);
    color: var(--ink);
  }
  .zoom .frames {
    margin-right: 4px;
  }

  .time {
    grid-area: 3 / 2;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 24px 16px 14px;
    background: var(--raised);
    border-top: 1px solid var(--line);
  }
  .play {
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--ground);
    display: grid;
    place-items: center;
  }
  .play svg {
    width: 20px;
    fill: currentColor;
  }
  .ways {
    flex: none;
    display: grid;
    gap: 5px;
  }
  .again {
    font-size: 12.500px;
    color: var(--muted);
    font-weight: 500;
  }
  .again.on {
    color: var(--ink);
  }
  .line {
    position: relative;
    flex: 1;
    min-width: 0;
    height: 52px;
    cursor: ew-resize;
    touch-action: none;
  }
  .line canvas {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 9px;
    background: var(--sunk);
  }
  .head {
    position: absolute;
    top: -5px;
    bottom: -5px;
    width: 3px;
    margin-left: -1.500px;
    border-radius: 2px;
    background: var(--lit);
    box-shadow: 0 0 0 1.500px var(--raised);
    pointer-events: none;
  }
  .head b {
    position: absolute;
    bottom: 100%;
    left: 50%;
    translate: -50%;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .length {
    flex: none;
    width: 34px;
    text-align: right;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }

  .right {
    grid-column: 3;
    border-left: 1px solid var(--line);
    padding: 8px 14px 24px;
  }
  .right h2 {
    padding: 22px 0 8px;
  }
  .tabs,
  .flav {
    display: flex;
    gap: 18px;
    font-weight: 600;
  }
  .tabs {
    height: 38px;
  }
  .tabs button,
  .flav button {
    color: var(--muted);
    padding: 6px 0;
  }
  .tabs .on,
  .flav .on {
    color: var(--ink);
  }
  .about {
    color: var(--muted);
    text-wrap: pretty;
  }
  .looks {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 14px 0;
  }
  .looks button {
    height: 30px;
    padding: 0 11px;
    border-radius: 9px;
    font-weight: 550;
    background: var(--sunk);
  }
  .looks .on {
    background: var(--ink);
    color: var(--ground);
  }
  .set {
    display: grid;
    gap: 6px;
  }
  .plain {
    justify-self: start;
    display: inline-block;
    padding: 6px 0;
    font-weight: 550;
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-underline-offset: 4px;
  }
  .code {
    margin: 10px 0 14px;
    padding: 14px;
    border-radius: 11px;
    background: var(--sunk);
  }
  .code :global(pre) {
    font-size: 12px;
  }
  @media (max-width: 1180px) and (min-width: 861px) {
    .studio {
      grid-template-columns: 158px minmax(0, 1fr) 270px;
    }
    .ways,
    .length {
      display: none;
    }
  }
  @media (max-width: 860px) {
    .studio {
      display: flex;
      flex-direction: column;
      height: auto;
      min-height: 100dvh;
      font-size: 15px;
    }
    header {
      grid-template-columns: 1fr auto;
      position: sticky;
      top: 0;
      z-index: 2;
      height: 58px;
    }
    .brand span,
    .icon,
    .tools > .quiet {
      display: none;
    }
    .brand {
      padding: 10px;
      margin-left: -10px;
      grid-area: 1 / 1;
    }
    header h1 {
      grid-row: 1;
      grid-column: 1;
      margin-left: 34px;
      font-size: 17px;
    }
    .tools {
      grid-area: 1 / 2;
    }
    .tools .real span {
      display: none;
    }
    .tools .real {
      display: inline-flex;
    }
    .tools :global(.pill) {
      height: 42px;
    }
    .left {
      order: -1;
      display: contents;
    }
    .left h2,
    .left ul:last-of-type {
      display: none;
    }
    .left ul {
      display: flex;
      overflow: auto;
      background: var(--raised);
      padding: 6px 10px;
      gap: 2px;
      flex: none;
    }
    .left li > * {
      white-space: nowrap;
      padding: 10px 12px;
    }
    .table {
      height: 54svh;
      flex: none;
      touch-action: pan-y;
    }
    .zoom .frames button {
      height: 38px;
    }
    .zoom > button {
      height: 42px;
      min-width: 40px;
    }
    .time {
      padding-inline: 12px;
    }
    .ways,
    .length {
      display: none;
    }
    .right {
      border: 0;
      padding-bottom: 50px;
    }
    .looks button {
      height: 42px;
      padding: 0 14px;
    }
    .tabs {
      height: 48px;
    }
    .tabs button,
    .flav button {
      padding: 10px 0;
    }
  }
  .pill.real {
    gap: 0.28em;
  }
</style>
