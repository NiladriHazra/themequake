<script lang="ts">
  // where an effect is made your own: every effect on the left, the real thing running in the middle, every setting on the right
  import { onMount, tick } from "svelte";
  import { goto } from "$app/navigation";
  import type { Control } from "$themequake/index.js";
  import { isDark, paint, root, still } from "$themequake/core/page.js";
  import { code, files, flavours } from "$lib/code";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Logo from "$lib/kit/Logo.svelte";
  import Tools from "$lib/kit/Tools.svelte";
  import { iconOf } from "$lib/kinds";
  import { prefs } from "$lib/prefs.svelte";
  import { Editor, SPEED } from "./editor.svelte";
  import Hint from "./Hint.svelte";
  import Looks from "./Looks.svelte";
  import { pages, sizes } from "./pages";
  import Rail from "./Rail.svelte";
  import Row from "./Row.svelte";
  import Time from "./Time.svelte";

  let { id, hash = "" }: { id: string; hash?: string } = $props();
  const ed = new Editor();
  // svelte-ignore state_referenced_locally
  ed.read(id, hash);
  // on a phone the page to try it on is a phone too, which fills the screen
  if (matchMedia("(max-width: 760px)").matches) ed.device = "phone";

  let canvas: HTMLCanvasElement;
  let box: HTMLDivElement;
  let room = $state({ w: 0, h: 0 });
  let dark = $state(false);
  let tab = $state<"design" | "code">("design");
  let list = $state(false);
  let bare = $state(false);
  // the list can go away, and on a phone so can the settings
  let fold = $state(false);
  let sheet = $state(false);
  let hint = $state.raw<{ name: string; c: Control; el: HTMLElement } | null>(null);
  let wait = 0;

  const [w, h] = $derived(sizes[ed.device]);
  const scale = $derived(Math.min(room.w / w, room.h / h, 1.35));
  const wide = $derived(Math.floor(w * scale));
  const tall = $derived(Math.floor(h * scale));
  const how = $derived(flavours.find((f) => f.id === prefs.how)!.name);
  const text = $derived(code(ed.e, ed.opts, ed.from, prefs.how));

  type Group = { name: string; rows: [string, Control][] };
  // an effect that has not sorted its settings yet gets them by kind
  const groups = $derived.by(() => {
    const out: Group[] = [];
    for (const [key, c] of Object.entries(ed.e.fx.controls)) {
      const name = c.group ?? (c.type === "color" ? "Colour" : "Shape");
      const g = out.find((o) => o.name === name);
      g ? g.rows.push([key, c]) : out.push({ name, rows: [[key, c]] });
    }
    return out;
  });
  const touched = (g: Group) => g.rows.some(([k, c]) => ed.opts[k] !== c.value);

  onMount(() => {
    dark = isDark();
    prefs.read();
    try {
      fold = localStorage.getItem("studio-list") === "away";
    } catch {}
    const end = ed.start(canvas);
    const o = new ResizeObserver(([x]) => (room = { w: x!.contentRect.width, h: x!.contentRect.height }));
    o.observe(box);
    return () => (o.disconnect(), end());
  });
  // the picture is made anew only once the window has stopped changing
  let last = "";
  let later = 0;
  $effect(() => {
    const now = `${ed.page} ${ed.device}`;
    const to = wide;
    if (to < 40) return;
    clearTimeout(later);
    later = window.setTimeout(() => ed.size(to), now === last || !last ? (last ? 180 : 0) : 0);
    last = now;
  });

  function aim(to: typeof hint) {
    clearTimeout(wait);
    // the first one waits for a pointer that stays, the next ones follow it
    wait = window.setTimeout(() => (hint = to), to ? (hint ? 40 : 260) : 120);
    if (!to && hint && !matchMedia("(hover: hover)").matches) hint = null;
  }
  const quiet = () => (clearTimeout(wait), (hint = null));

  function swap() {
    dark = !dark;
    still(() => paint(root(), dark));
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }

  function put() {
    fold = !fold;
    try {
      localStorage.setItem("studio-list", fold ? "away" : "");
    } catch {}
  }
  // the sheet follows a push of the finger up or down
  let grip = 0;
  const lift = (ev: PointerEvent) => {
    const by = ev.clientY - grip;
    sheet = Math.abs(by) < 8 ? !sheet : by < 0;
  };

  // the dot where it starts, and a tap on the page
  let moving = $state(false);
  function grab(ev: PointerEvent) {
    if (ev.button) return;
    ev.stopPropagation();
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    moving = true;
    ed.hold({ label: "", value: 0, at: 0.28 });
  }
  function drag(ev: PointerEvent) {
    if (!moving) return;
    const b = canvas.getBoundingClientRect();
    ed.put([(ev.clientX - b.x) / b.width, (ev.clientY - b.y) / b.height]);
  }
  const drop = () => moving && ((moving = false), ed.letGo());
  function step(ev: KeyboardEvent) {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (!by) return;
    ev.preventDefault();
    ev.stopPropagation();
    ed.put([ed.spot[0] + by[0]! / 100, ed.spot[1] + by[1]! / 100]);
  }

  function keys(ev: KeyboardEvent) {
    const el = ev.target as HTMLElement;
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "z" && !el.closest("input")) return ev.preventDefault(), ed.back(ev.shiftKey ? 1 : -1);
    if (ev.key === "Escape") {
      if (list) list = false;
      else if (sheet) sheet = false;
      else if (bare) bare = false;
      return;
    }
    if (ev.metaKey || ev.ctrlKey || ev.altKey || el.closest("input, textarea")) return;
    if (ev.key === " " && !el.closest("button, a")) ev.preventDefault(), ed.toggle();
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") ev.preventDefault(), ed.nudge(ev.key === "ArrowLeft" ? -1 : 1);
    else if (ev.key === "l") ed.loop = !ed.loop;
    else if (ev.key === "f") bare = !bare;
  }
  async function open() {
    list = !list;
    await tick();
  }
</script>

<svelte:window onkeydown={keys} />

<div class="studio" class:bare class:fold class:sheet>
  <header>
    <div class="left">
      <a class="home" href="/#components" onclick={(ev) => (ev.preventDefault(), goto("/#components"))}><Icon name="back" size={18} /><Logo size={18} /><span>All effects</span></a>
    </div>
    <div class="name">
      <button class="pick" onclick={open} aria-expanded={list} aria-label="{ed.e.name}. Choose another effect"><h1 class="serif">{ed.e.name}</h1><Icon name="down" size={18} /></button>
      <p>{ed.e.line}</p>
    </div>
    <div class="right">
      <Button kind="bare" size="s" icon="undo" aria-label="Undo" title="Undo" disabled={!ed.past.length} onclick={() => ed.back(-1)} />
      <Button kind="bare" size="s" icon="redo" aria-label="Redo" title="Redo" disabled={!ed.ahead.length} onclick={() => ed.back(1)} />
      <Button kind="bare" size="s" icon={dark ? "sun" : "moon"} aria-label={dark ? "Light editor" : "Dark editor"} title={dark ? "Light editor" : "Dark editor"} onclick={swap} />
    </div>
  </header>

  <nav class:list aria-label="Effects"><Rail {ed} onpick={() => (list = false)} /></nav>
  {#if list}<button class="veil" aria-label="Close the list" onclick={() => (list = false)}></button>{/if}

  <main>
    <div class="view">
      <button class="side" aria-expanded={!fold} aria-label={fold ? "Show the list of effects" : "Hide the list of effects"} title={fold ? "Show the list of effects" : "Hide the list of effects"} onclick={put}><Icon name="list" size={18} /></button>
      <div class="pages" role="radiogroup" aria-label="Page it is tried on">
        {#each pages as p (p.id)}<button role="radio" aria-checked={p.id === ed.page} onclick={() => ed.show(p.id, ed.device)}>{p.name}</button>{/each}
      </div>
      <div class="pages" role="radiogroup" aria-label="Screen">
        <button role="radio" aria-checked={ed.device === "desktop"} aria-label="Desktop" title="Desktop" onclick={() => ed.show(ed.page, "desktop")}><Icon name="screen" size={18} /></button>
        <button role="radio" aria-checked={ed.device === "phone"} aria-label="Phone" title="Phone" onclick={() => ed.show(ed.page, "phone")}><Icon name="phone" size={18} /></button>
      </div>
      <button class="big" aria-pressed={bare} title="Only the picture  (F)" aria-label="Only the picture" onclick={() => (bare = !bare)}><Icon name="grow" size={18} /></button>
    </div>
    <div class="room" bind:this={box}>
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="frame" class:ready={ed.ready || ed.broken} class:moving style:width="{wide}px" style:height="{tall}px" onclick={(ev) => !(ev.target as Element).closest(".spot") && ed.toggle()}>
        <canvas bind:this={canvas}></canvas>
        {#if ed.ready}
          <button class="spot" class:calm={ed.playing} style:left="{ed.spot[0] * 100}%" style:top="{ed.spot[1] * 100}%" class:low={ed.spot[1] < 0.2} class:end={ed.spot[0] > 0.8} class:start={ed.spot[0] < 0.2} aria-label="Where it starts. Drag it, or use the arrows" onpointerdown={grab} onpointermove={drag} onpointerup={drop} onpointercancel={drop} onkeydown={step}><i></i><span>{moving ? `${Math.round(ed.spot[0] * 100)}, ${Math.round(ed.spot[1] * 100)}` : "Starts here. Drag it"}</span></button>
        {/if}
      </div>
      {#if ed.broken}<p class="broken" role="status">This browser cannot draw the effect here. The settings and the code still work.</p>{/if}
    </div>
    <div class="dock"><Time {ed} /></div>
  </main>

  <aside aria-label="Settings of {ed.e.name}">
    <button class="pull" aria-label={sheet ? "Fold the settings away" : "Open the settings"} onpointerdown={(ev) => (grip = ev.clientY)} onpointerup={lift} onkeydown={(ev) => ev.key === "Enter" && (sheet = !sheet)}></button>
    <div class="closed">
      <Button size="m" icon="tune" onclick={() => (sheet = true)}>Settings{ed.changed ? `, ${ed.changed} changed` : ""}</Button>
      <Copy {text} label="Copy {how} code" kind="main" size="m" />
    </div>
    <div class="lead">
    <button class="tiny" onclick={ed.toggle} disabled={ed.broken} aria-label={ed.playing ? "Pause" : "Play"}><Icon name={ed.playing ? "pause" : "play"} size={18} /></button>
    <div class="tabs" role="tablist">
      <i style:translate="{tab === 'code' ? 100 : 0}% 0"></i>
      <button role="tab" aria-selected={tab === "design"} onclick={() => (tab = "design")}>Design</button>
      <button role="tab" aria-selected={tab === "code"} onclick={() => (tab = "code")}>Code</button>
    </div>
    </div>
    {#if tab === "design"}
      <div class="body" onscroll={quiet}>
        <section>
          <div class="head"><h2>Looks</h2><button class="small" onclick={() => ed.dice()}><Icon name="dice" size={16} />Surprise me</button></div>
          <Looks {ed} />
        </section>
        {#each groups as g (ed.id + g.name)}
          <section>
            <div class="head"><h2>{g.name}</h2>{#if touched(g)}<button class="small" onclick={() => ed.reset(g.rows.map(([k]) => k))}>Reset</button>{/if}</div>
            <div class="rows">{#each g.rows as [key, c] (key)}<Row {ed} name={key} {c} onhint={aim} />{/each}</div>
          </section>
        {/each}
        <section>
          <div class="head"><h2>Timing and place</h2>{#if ed.opts.speed !== 1 || ed.from}<button class="small" onclick={() => (ed.reset(["speed"]), ed.put(null))}>Reset</button>{/if}</div>
          <div class="rows">
            <Row {ed} name="speed" c={SPEED} onhint={aim} />
            <div class="from">
              <span>Starts from</span>
              <div>
                <button aria-pressed={!ed.from} onclick={() => ed.put(null)}>Button</button>
                <button aria-pressed={ed.from?.[0] === 0.5 && ed.from[1] === 0.5} onclick={() => ed.put([0.5, 0.5])}>Centre</button>
                {#if ed.from && !(ed.from[0] === 0.5 && ed.from[1] === 0.5)}<button aria-pressed="true">{Math.round(ed.from[0] * 100)}, {Math.round(ed.from[1] * 100)}</button>{/if}
              </div>
            </div>
          </div>
        </section>
      </div>
    {:else}
      <div class="body code">
        <p class="file"><Icon name="file" size={16} />{files[prefs.how]}</p>
        <Code {text} word={ed.e.code} icon={iconOf(ed.e.set)} />
      </div>
    {/if}
    <footer class:late={tab === "design"}>
      <Tools small wide />
      <Copy {text} label={`Copy ${how} code${ed.changed ? `, ${ed.changed} changed` : ""}`} kind="main" size="m" />
    </footer>
  </aside>
  {#if hint && ed.ready}<Hint {ed} {...hint} />{/if}
</div>

<style>
  .studio {
    --panel: var(--ground);
    position: fixed;
    inset: 0;
    display: grid;
    grid-template: 60px minmax(0, 1fr) / 232px minmax(0, 1fr) 340px;
    grid-template-areas: "top top top" "rail main side";
    background: var(--ground);
    overflow: hidden;
    transition: grid-template-columns 0.45s var(--ease), grid-template-rows 0.45s var(--ease);
  }
  .pull,
  .closed,
  .tiny {
    display: none;
  }
  header {
    grid-area: top;
    display: grid;
    grid-template-columns: 232px minmax(0, 1fr) 340px;
    align-items: center;
    box-shadow: 0 1px var(--line);
    z-index: 2;
  }
  .home {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    height: 36px;
    margin-left: 12px;
    padding: 0 12px 0 9px;
    border-radius: 8px;
    transition: background-color 0.15s;
  }
  .home:hover {
    background: var(--soft);
  }
  .name {
    display: flex;
    align-items: baseline;
    gap: 16px;
    min-width: 0;
    padding: 0 24px;
    white-space: nowrap;
  }
  .name h1 {
    font-size: 27px;
    line-height: 1.1;
  }
  .name p {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--muted);
  }
  .pick {
    display: flex;
    align-items: center;
    gap: 6px;
    pointer-events: none;
  }
  .pick :global(svg) {
    display: none;
  }
  .right {
    display: flex;
    justify-content: flex-end;
    gap: 2px;
    padding-right: 12px;
  }
  nav {
    grid-area: rail;
    min-height: 0;
    overflow: hidden;
    transition: visibility 0.45s;
    box-shadow: 1px 0 var(--line);
  }
  nav > :global(*) {
    width: 232px;
  }
  .veil {
    display: none;
  }
  .view .side {
    margin-left: -7px;
  }
  main {
    grid-area: main;
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    background: color-mix(in oklab, var(--soft) 42%, var(--ground));
  }
  .view {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    padding: 12px 24px 0;
  }
  .pages {
    display: flex;
    gap: 2px;
  }
  .pages + .pages {
    margin-left: auto;
  }
  .view button {
    display: grid;
    place-items: center;
    height: 30px;
    min-width: 32px;
    padding: 0 10px;
    border-radius: 7px;
    color: var(--muted);
    transition: color 0.15s, background-color 0.15s;
  }
  .view button:has(:global(svg)) {
    padding: 0 7px;
  }
  .view button:hover {
    color: var(--ink);
  }
  .view [aria-checked="true"],
  .view [aria-pressed="true"] {
    background: var(--press);
    color: var(--ink);
  }
  .room {
    position: relative;
    flex: 1;
    min-height: 0;
    display: grid;
    place-items: center;
    margin: 12px 24px 22px;
  }
  .frame {
    position: absolute;
    border-radius: 12px;
    cursor: pointer;
    background: var(--press);
    box-shadow: 0 0 0 1px #0000000f, 0 2px 4px #33333010, 0 30px 60px -24px #33333055;
    opacity: 0.6;
    transition: opacity 0.4s;
  }
  :global(.dark) .frame {
    box-shadow: 0 0 0 1px #ffffff14, 0 30px 70px -20px #000;
  }
  .frame.ready {
    opacity: 1;
  }
  .frame canvas {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
  }
  .spot {
    position: absolute;
    width: 36px;
    height: 36px;
    margin: -18px;
    border-radius: 50%;
    cursor: grab;
    touch-action: none;
    transition: opacity 0.25s;
  }
  .spot i {
    position: absolute;
    inset: 9px;
    border-radius: 50%;
    border: 2.5px solid #fff;
    background: #e6ff9c;
    box-shadow: 0 0 0 1px #0000004d, 0 2px 8px #0006;
    transition: inset 0.35s var(--spring);
  }
  .spot:hover i,
  .moving .spot i {
    inset: 6px;
  }
  .moving .spot {
    cursor: grabbing;
  }
  .calm {
    opacity: 0;
  }
  .frame:hover .calm,
  .calm:focus-visible {
    opacity: 1;
  }
  .spot span {
    position: absolute;
    bottom: calc(100% + 4px);
    left: 50%;
    translate: -50% 4px;
    padding: 5px 9px;
    border-radius: 6px;
    background: #22231f;
    color: #f6f4ec;
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.15s, translate 0.3s var(--ease);
    pointer-events: none;
  }
  .low span {
    bottom: auto;
    top: calc(100% + 4px);
  }
  .end span {
    left: auto;
    right: 0;
    translate: 0 4px;
  }
  .start span {
    left: 0;
    translate: 0 4px;
  }
  .spot:is(:hover, :focus-visible) span,
  .moving .spot span {
    opacity: 1;
  }
  .broken {
    position: absolute;
    bottom: 16px;
    padding: 8px 14px;
    border-radius: 8px;
    background: #22231f;
    color: #f6f4ec;
  }
  .dock {
    flex: none;
    padding: 14px 24px 12px;
    background: var(--ground);
    box-shadow: 0 -1px var(--line);
  }
  aside {
    grid-area: side;
    display: flex;
    flex-direction: column;
    min-height: 0;
    box-shadow: -1px 0 var(--line);
  }
  .tabs {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 1fr;
    flex: none;
    margin: 12px 16px 4px;
    padding: 3px;
    border-radius: 9px;
    background: var(--soft);
  }
  .tabs i {
    position: absolute;
    inset: 3px auto 3px 3px;
    width: calc(50% - 3px);
    border-radius: 7px;
    background: var(--ground);
    box-shadow: 0 1px 2px #0000001f, 0 0 0 0.5px #0000001a;
    transition: translate 0.4s var(--spring);
  }
  .tabs button {
    position: relative;
    height: 30px;
    color: var(--muted);
    transition: color 0.15s;
  }
  .tabs [aria-selected="true"],
  .tabs button:hover {
    color: var(--ink);
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    padding: 0 16px 24px;
  }
  section {
    padding: 14px 0 16px;
  }
  section + section {
    border-top: 1px solid var(--line);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 26px;
    margin-bottom: 8px;
  }
  h2 {
    font-size: 12.5px;
    font-weight: 600;
  }
  .small {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    margin-right: -8px;
    padding: 0 8px;
    border-radius: 6px;
    color: var(--muted);
    transition: color 0.15s, background-color 0.15s;
  }
  .small:hover {
    background: var(--soft);
    color: var(--ink);
  }
  .rows {
    display: grid;
    gap: 2px;
  }
  .from {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 36px;
  }
  .from div {
    display: flex;
    padding: 2px;
    border-radius: 8px;
    background: var(--soft);
  }
  .from button {
    height: 26px;
    padding: 0 11px;
    border-radius: 6px;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .from button:hover {
    color: var(--ink);
  }
  .from [aria-pressed="true"] {
    background: var(--ground);
    color: var(--ink);
    box-shadow: 0 1px 2px #0000001f, 0 0 0 0.5px #0000001a;
  }
  .code {
    padding-top: 12px;
  }
  .code :global(pre) {
    font-size: 11.5px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .code :global(.line::before) {
    display: none;
  }
  .file {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    color: var(--muted);
  }
  footer {
    display: grid;
    gap: 8px;
    flex: none;
    padding: 10px 16px 16px;
    box-shadow: 0 -1px var(--line);
  }
  .fold:not(.bare) {
    grid-template-columns: 0 minmax(0, 1fr) 340px;
  }
  .fold nav {
    visibility: hidden;
  }
  .bare {
    grid-template-columns: 0 minmax(0, 1fr) 0;
  }
  .bare :is(nav, aside) {
    visibility: hidden;
  }
  @media (max-width: 1180px) {
    .studio:not(.bare) {
      grid-template-columns: 0 minmax(0, 1fr) 316px;
    }
    header {
      grid-template-columns: auto minmax(0, 1fr) auto;
    }
    nav {
      position: fixed;
      z-index: 20;
      inset: 60px auto 0 0;
      width: min(300px, 86vw);
      background: var(--ground);
      box-shadow: var(--float);
      visibility: hidden;
      translate: -100% 0;
      transition: translate 0.4s var(--ease), visibility 0.4s;
    }
    nav > :global(*) {
      width: auto;
    }
    .view .side {
      display: none;
    }
    nav.list {
      visibility: visible;
      translate: 0 0;
    }
    .veil {
      display: block;
      position: fixed;
      z-index: 19;
      inset: 60px 0 0;
      background: #0000004d;
      cursor: default;
    }
    .pick {
      pointer-events: auto;
    }
    .pick :global(svg) {
      display: block;
    }
  }
  @media (max-width: 760px) {
    .studio,
    .studio:not(.bare) {
      grid-template: 52px minmax(0, 1fr) calc(76px + env(safe-area-inset-bottom)) / minmax(0, 1fr);
      grid-template-areas: "top" "main" "side";
    }
    .studio.sheet {
      grid-template-rows: 52px minmax(0, 1fr) 48dvh;
    }
    .studio.bare {
      grid-template-rows: 52px minmax(0, 1fr) 0px;
    }
    .sheet :is(.view, .dock) {
      display: none;
    }
    .pull {
      display: block;
      position: relative;
      flex: none;
      height: 20px;
      touch-action: none;
    }
    .pull::before {
      content: "";
      position: absolute;
      top: 7px;
      left: calc(50% - 18px);
      width: 36px;
      height: 4px;
      border-radius: 2px;
      background: var(--press);
    }
    .closed {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding: 0 12px;
    }
    .studio:not(.sheet) aside > :not(.pull, .closed),
    .sheet .closed,
    .late {
      display: none;
    }
    .lead {
      display: grid;
      grid-template-columns: 44px minmax(0, 1fr);
      gap: 10px;
      padding: 0 16px 4px;
    }
    .tiny {
      display: grid;
      place-items: center;
      height: 44px;
      border-radius: 50%;
      background: var(--act);
      color: var(--act-on);
    }
    .lead .tabs {
      margin: 0;
    }
    .tabs button {
      height: 38px;
    }
    .home {
      margin-left: 6px;
    }
    .home span,
    .name p {
      display: none;
    }
    .name {
      padding: 0 6px;
    }
    .name h1 {
      font-size: 23px;
    }
    nav,
    .veil {
      top: 52px;
    }
    .right {
      padding-right: 6px;
    }
    .view {
      padding: 6px 12px 0;
    }
    .room {
      margin: 8px 12px 10px;
    }
    .dock {
      padding: 8px 14px 10px;
    }
    aside {
      border-radius: 16px 16px 0 0;
      background: var(--ground);
      box-shadow: 0 -1px var(--line), 0 -12px 30px -18px #0005;
      overflow: hidden;
      z-index: 1;
    }
    .body {
      padding-bottom: 12px;
    }
    footer {
      grid-template-columns: auto minmax(0, 1fr);
      padding: 8px 16px calc(8px + env(safe-area-inset-bottom));
    }
  }
  @media (pointer: coarse) {
    .from {
      height: 48px;
      font-size: 14px;
    }
    .from button {
      height: 34px;
    }
  }
</style>
