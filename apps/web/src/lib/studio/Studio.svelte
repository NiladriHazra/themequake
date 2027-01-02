<script lang="ts">
  // where an effect is made your own: every effect on the left, the real thing running in the middle, every setting on the right
  import { onMount } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { goto } from "$app/navigation";
  import type { Control } from "$themequake/index.js";
  import { isDark, paint, root, still } from "$themequake/core/page.js";
  import { code, files, flavours } from "$lib/code";
  import Button from "$lib/kit/Button.svelte";
  import Code from "$lib/kit/Code.svelte";
  import Copy from "$lib/kit/Copy.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import Tools from "$lib/kit/Tools.svelte";
  import { prefs } from "$lib/prefs.svelte";
  import { tiles } from "$lib/tiles";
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

  const screens = [{ id: "desktop" as const, name: "Desktop" }, { id: "phone" as const, name: "Phone" }];
  const tabs = [{ id: "design" as const, name: "Settings" }, { id: "code" as const, name: "Code" }];
  type Place = "button" | "centre" | "mine";
  const places: { id: Place; name: string }[] = [{ id: "button", name: "Button" }, { id: "centre", name: "Centre" }];
  const middle = $derived(ed.from?.[0] === 0.5 && ed.from[1] === 0.5);

  type Group = { name: string; rows: [string, Control][] };
  // an effect that has not sorted its settings yet gets them by kind
  const groups = $derived.by(() => {
    const out: Group[] = [];
    for (const [key, c] of Object.entries(ed.e.fx.controls)) {
      // it would change nothing yet
      if (Object.entries(c.needs ?? {}).some(([k, least]) => Number(ed.opts[k]) < least)) continue;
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

  // the name in the bar opens and closes the list: beside the page where there is room, over it where there is not
  const small = new MediaQuery("max-width: 1280px");
  const listed = $derived(small.current ? list : !fold && !bare);
  function turn() {
    if (bare) return void ((bare = false), (fold = false), small.current && (list = true));
    if (small.current) return void (list = !list);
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

  // the code alone does nothing without the files it asks for
  let folder = $state(false);
  let gone = 0;
  function tellFolder() {
    folder = true;
    clearTimeout(gone);
    gone = window.setTimeout(() => (folder = false), 9000);
  }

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
</script>

<svelte:window onkeydown={keys} />

{#snippet tries()}
  <Seg calm label="Page it is tried on" items={pages} value={ed.page} onset={(p) => ed.show(p, ed.device)} />
  <Seg calm label="Screen" items={screens} value={ed.device} onset={(d) => ed.show(ed.page, d)}>
    {#snippet face(i)}<span class="icon" title={i.name}><Icon name={i.id === "phone" ? "phone" : "screen"} size={18} /><b>{i.name}</b></span>{/snippet}
  </Seg>
{/snippet}

<div class="studio" class:bare class:fold class:sheet>
  <header>
    <div class="left">
      <a class="back" href="/#components" onclick={(ev) => (ev.preventDefault(), goto("/#components"))}><Icon name="back" size={17} />All effects</a>
      <button class="pick" onclick={turn} aria-expanded={listed} title={listed ? "Hide the list of effects" : "Pick another effect"}>{#key ed.id}<img src="{tiles}{ed.id}.webp" alt="" onerror={(ev) => ((ev.currentTarget as HTMLElement).hidden = true)} />{/key}<h1>{ed.e.name}</h1><span class="more" class:up={listed}><Icon name="down" size={16} /></span></button>
    </div>
    <div class="view">{@render tries()}</div>
    <div class="right">
      <div class="pair">
      <Button kind="bare" size="s" icon="undo" aria-label="Undo" data-tip="Undo" disabled={!ed.past.length} onclick={() => ed.back(-1)} />
      <Button kind="bare" size="s" icon="redo" aria-label="Redo" data-tip="Redo" disabled={!ed.ahead.length} onclick={() => ed.back(1)} />
      </div>
      <Button kind="bare" size="s" icon="half" aria-label="Editor colours: {dark ? 'dark' : 'light'}. Change them" data-tip="Make the editor {dark ? 'light' : 'dark'}" onclick={swap} />
      <span class="copy"><Copy {text} label="Copy {how} code" kind="main" size="s" after={() => ((tab = "code"), tellFolder())} /></span>
    </div>
  </header>

  <nav class="card" class:list aria-label="Effects"><Rail {ed} onpick={() => (list = false)} /></nav>
  {#if list}<button class="veil" aria-label="Close the list" onclick={() => (list = false)}></button>{/if}

  <main>
    <div class="room" bind:this={box}>
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="frame" class:ready={ed.ready || ed.broken} class:moving style:width="{wide}px" style:height="{tall}px" onclick={(ev) => !(ev.target as Element).closest(".spot") && ed.toggle()}>
        <canvas class:shown={ed.shown} bind:this={canvas}></canvas>
        {#if ed.ready}
          <button class="spot" class:calm={ed.playing} style:left="{ed.spot[0] * 100}%" style:top="{ed.spot[1] * 100}%" class:low={ed.spot[1] < 0.2} class:end={ed.spot[0] > 0.8} class:start={ed.spot[0] < 0.2} aria-label="Where it starts. Drag it, or use the arrows" onpointerdown={grab} onpointermove={drag} onpointerup={drop} onpointercancel={drop} onkeydown={step}><i></i><span>{moving ? `${Math.round(ed.spot[0] * 100)}, ${Math.round(ed.spot[1] * 100)}` : "Starts here. Drag it"}</span></button>
        {/if}
      </div>
      {#if ed.waiting && ed.shown && !ed.broken}<p class="soon" role="status"><i></i>Getting {ed.e.name} ready</p>{/if}
      {#if ed.broken}<p class="broken" role="status">This browser cannot draw the effect here. The settings and the code still work.</p>{/if}
    </div>
    <div class="card dock"><Time {ed} {bare} onbare={() => (bare = !bare)} /></div>
  </main>

  <aside class="card" aria-label="Settings of {ed.e.name}">
    <button class="pull" aria-label={sheet ? "Fold the settings away" : "Open the settings"} onpointerdown={(ev) => (grip = ev.clientY)} onpointerup={lift} onkeydown={(ev) => ev.key === "Enter" && (sheet = !sheet)}></button>
    <div class="closed">
      <Button size="m" icon="tune" onclick={() => (sheet = true)}>Settings{ed.changed ? `, ${ed.changed} changed` : ""}</Button>
      <Copy {text} label="Copy {how} code" kind="main" size="m" after={tellFolder} />
    </div>
    <div class="lead">
      <button class="tiny" onclick={ed.toggle} disabled={ed.broken} aria-label={ed.playing ? "Pause" : "Play"}><Icon name={ed.playing ? "pause" : "play"} size={18} /></button>
      <Seg calm wide label="Panel" items={tabs} value={tab} onset={(t) => (tab = t)} />
    </div>
    {#if tab === "design"}
      <div class="body" onscroll={quiet}>
        <p class="line">{ed.e.line}</p>
        <section>
          <div class="head"><h2>Looks</h2><button class="small" onclick={() => ed.dice()}><Icon name="dice" size={16} />Surprise me</button></div>
          <Looks {ed} />
        </section>
        {#each groups as g (ed.id + g.name)}
          <section>
            <div class="head"><h2>{g.name}</h2>{#if touched(g)}<button class="small" onclick={() => ed.reset(g.rows.map(([k]) => k))}>Reset</button>{/if}</div>
            {#each g.rows as [key, c] (key)}<Row {ed} name={key} {c} onhint={aim} />{/each}
          </section>
        {/each}
        <section>
          <div class="head"><h2>Timing and place</h2>{#if ed.opts.speed !== 1 || ed.from}<button class="small" onclick={() => (ed.reset(["speed"]), ed.put(null))}>Reset</button>{/if}</div>
          <Row {ed} name="speed" c={SPEED} onhint={aim} />
          <div class="from">
            <span>Starts from</span>
            <Seg calm label="Starts from" items={ed.from && !middle ? [...places, { id: "mine", name: ed.from.map((v) => Math.round(v * 100)).join(", ") }] : places} value={!ed.from ? "button" : middle ? "centre" : "mine"} onset={(v) => v !== "mine" && ed.put(v === "centre" ? [0.5, 0.5] : null)} />
          </div>
        </section>
      </div>
    {:else}
      <div class="body code">
        <div class="tools"><Tools wide calm /></div>
        <p class="first">First put the <b>themequake</b> folder in your project. <a href="/themequake.zip" download>Get the folder</a></p>
        <p class="file"><Icon name="file" size={16} /><code>{files[prefs.how]}</code><span>{ed.changed ? `${ed.changed} changed` : "Default settings"}</span></p>
        <Code plain {text} word={ed.e.code} />
      </div>
      <footer><Copy {text} label="Copy {how} code" kind="main" size="m" after={tellFolder} /></footer>
    {/if}
  </aside>
  {#if folder}
    <div class="needs" role="status">
      <p><b>{how} code copied.</b> It also needs the <code>themequake</code> folder in your project.</p>
      <a href="/themequake.zip" download onclick={() => (folder = false)}>Get the folder</a>
      <button aria-label="Close" onclick={() => (folder = false)}><Icon name="close" size={16} /></button>
    </div>
  {/if}
  {#if hint && ed.ready}<Hint {ed} {...hint} />{/if}
</div>

<style>
  .studio {
    --table: color-mix(in oklab, var(--soft) 80%, var(--press) 20%);
    --card: #fcfbf7;
    --panel: var(--card);
    --gap: 8px;
    position: fixed;
    inset: 0;
    display: grid;
    grid-template: 56px minmax(0, 1fr) / 184px minmax(0, 1fr) 356px;
    grid-template-areas: "top top top" "rail main side";
    gap: 0 var(--gap);
    padding: 0 var(--gap) var(--gap);
    background: var(--table);
    overflow: hidden;
    font: 400 13px/1.5 var(--sans);
    letter-spacing: 0;
    transition: grid-template-columns 0.45s var(--ease), grid-template-rows 0.45s var(--ease);
  }
  :global(.dark) .studio {
    --table: #11110f;
    --card: #1d1d19;
  }
  .card {
    border-radius: 14px;
    background: var(--card);
  }
  .pull,
  .closed,
  .tiny,
  .veil,
  footer {
    display: none;
  }
  header {
    grid-area: top;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 16px;
    z-index: 2;
  }
  header :global(.calm) {
    background: color-mix(in oklab, var(--ink) 7%, transparent);
  }
  .left,
  .view,
  .right {
    display: flex;
    align-items: center;
    min-width: 0;
  }
  .left {
    gap: 8px;
  }
  .view {
    gap: 8px;
  }
  .right {
    justify-content: flex-end;
    gap: 2px;
  }
  .right :global(.bare:hover) {
    background: color-mix(in oklab, var(--ink) 7%, transparent);
  }
  .copy {
    display: contents;
  }
  .copy :global(button) {
    margin-left: 8px;
    border-radius: 8px;
  }
  /* both are things you can press, so both look it before you point at them */
  .back,
  .pick {
    display: flex;
    align-items: center;
    height: 36px;
    border-radius: 10px;
    background: var(--card);
    box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 8%, transparent), 0 1px 2px #0000000f;
    font-weight: 500;
    transition: background-color 0.14s, box-shadow 0.14s, scale 0.35s var(--spring);
  }
  .back {
    flex: none;
    gap: 7px;
    padding: 0 13px 0 10px;
  }
  .back :global(svg) {
    transition: translate 0.35s var(--spring);
  }
  .pick {
    gap: 9px;
    min-width: 0;
    padding: 0 9px 0 5px;
  }
  .pick img {
    flex: none;
    width: 36px;
    height: 26px;
    border-radius: 6px;
    object-fit: cover;
  }
  .pick :global(img[hidden]) {
    display: none;
  }
  .more {
    display: grid;
    flex: none;
    color: var(--muted);
    transition: rotate 0.35s var(--ease);
  }
  .up {
    rotate: 180deg;
  }
  @media (hover: hover) {
    .back:hover,
    .pick:hover {
      background: color-mix(in oklab, var(--ink) 7%, var(--card));
      box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 16%, transparent), 0 2px 6px -1px #0000001f;
    }
    .back:hover :global(svg) {
      translate: -3px 0;
    }
  }
  .back:active,
  .pick:active {
    scale: 0.965;
    background: color-mix(in oklab, var(--ink) 13%, var(--card));
    box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 16%, transparent);
    transition-duration: 0.05s;
  }
  .pair {
    display: flex;
    margin-right: 4px;
  }
  /* what a button without a word does */
  .studio :global([data-tip]) {
    position: relative;
  }
  @media (hover: hover) {
    .studio :global([data-tip]::after) {
      content: attr(data-tip);
      position: absolute;
      z-index: 40;
      top: calc(100% + 7px);
      left: 50%;
      translate: -50% -3px;
      padding: 5px 9px;
      border-radius: 6px;
      background: #22231f;
      color: #f6f4ec;
      font: 400 12.5px/1.4 var(--sans);
      letter-spacing: 0;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.12s, translate 0.25s var(--ease);
    }
    .studio :global([data-tip]:is(:hover, :focus-visible)::after) {
      opacity: 1;
      translate: -50% 0;
      transition-delay: 0.15s;
    }
    .studio .dock :global([data-tip]::after) {
      top: auto;
      bottom: calc(100% + 7px);
    }
    .studio .dock :global(.do [data-tip]::after) {
      left: auto;
      right: 0;
      translate: 0;
    }
  }
  .needs {
    position: fixed;
    z-index: 35;
    right: calc(var(--gap) + 10px);
    bottom: calc(var(--gap) + 10px);
    display: grid;
    grid-template-columns: minmax(0, 1fr) 32px;
    gap: 8px;
    width: 336px;
    padding: 12px 10px 12px 16px;
    border-radius: 12px;
    background: #22231f;
    color: #c9c7bd;
    box-shadow: var(--float);
    animation: drop 0.35s var(--ease);
  }
  @keyframes drop {
    from {
      opacity: 0;
      translate: 0 8px;
    }
  }
  .needs b {
    font-weight: 600;
    color: #f6f4ec;
  }
  .needs code {
    font: 500 12px var(--mono);
    color: #f6f4ec;
  }
  .needs a {
    justify-self: start;
    color: #e6ff9c;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .needs button {
    grid-area: 1 / 2;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    margin-top: -4px;
    border-radius: 8px;
  }
  .needs button:hover {
    color: #f6f4ec;
    background: #ffffff14;
  }
  h1 {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    font-weight: 600;
  }
  .icon b {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  nav {
    grid-area: rail;
    min-height: 0;
    overflow: hidden;
    transition: visibility 0.45s;
  }
  nav > :global(*) {
    width: 184px;
  }
  main {
    grid-area: main;
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
  }
  .room {
    position: relative;
    flex: 1;
    min-height: 0;
    display: grid;
    place-items: center;
    margin: 10px 20px 20px;
  }
  .frame {
    position: absolute;
    border-radius: 12px;
    cursor: pointer;
    background: var(--soft);
    box-shadow: 0 0 0 1px #0000000f, 0 2px 4px #33333010, 0 30px 60px -24px #33333055;
  }
  :global(.dark) .frame {
    box-shadow: 0 0 0 1px #ffffff14, 0 30px 70px -20px #000;
  }
  .frame canvas {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    opacity: 0;
    transition: opacity 0.3s;
  }
  .shown {
    opacity: 1 !important;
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
  /* only when there is something to wait for: what is ready at once says nothing */
  .soon {
    position: absolute;
    bottom: 18px;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 7px 14px 7px 10px;
    border-radius: 17px;
    background: #22231f;
    color: #f6f4ec;
    font-weight: 500;
    box-shadow: 0 0 0 1px #ffffff1f, var(--float);
    animation: drop 0.3s 0.3s var(--ease) backwards;
    pointer-events: none;
  }
  .soon i {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 2px solid #ffffff3d;
    border-top-color: #e6ff9c;
    animation: round 0.8s linear infinite;
  }
  @keyframes round {
    to {
      transform: rotate(1turn);
    }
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
    padding: 12px 16px 16px;
  }
  aside {
    grid-area: side;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }
  .lead {
    flex: none;
    padding: 12px 16px 6px;
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    padding: 6px 16px 28px;
  }
  .line {
    margin: 4px 0 20px;
    color: var(--muted);
    text-wrap: pretty;
  }
  section + section {
    margin-top: 20px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 26px;
    margin-bottom: 4px;
  }
  h2 {
    font-size: 14px;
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
  .small:active {
    background: var(--press);
  }
  .from {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 36px;
  }
  .code {
    padding-top: 6px;
  }
  .tools :global(label) {
    padding: 0 5px;
    font-size: 12.5px;
  }
  .tools :global(.tool) {
    gap: 5px;
  }
  .code :global(pre) {
    font-size: 11.5px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .code :global(.line::before) {
    display: none;
  }
  .first {
    margin-top: 16px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .first b {
    font: 500 12px var(--mono);
    color: var(--ink);
  }
  .first a {
    white-space: nowrap;
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .file {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 18px 0 12px;
  }
  .file code {
    font: 500 12px var(--mono);
  }
  .file span {
    margin-left: auto;
    color: var(--muted);
  }
  .fold:not(.bare) {
    grid-template-columns: 0 minmax(0, 1fr) 356px;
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
  @media (max-width: 1280px) {
    .needs {
      width: 320px;
    }
    .studio:not(.bare) {
      grid-template-columns: minmax(0, 1fr) 340px;
      grid-template-areas: "top top" "main side";
    }
    .studio.bare {
      grid-template-columns: minmax(0, 1fr) 0;
      grid-template-areas: "top top" "main side";
    }
    nav {
      position: fixed;
      z-index: 20;
      inset: 56px auto 8px 8px;
      width: min(300px, 86vw);
      box-shadow: var(--float);
      visibility: hidden;
      translate: -108% 0;
      transition: translate 0.4s var(--ease), visibility 0.4s;
    }
    nav.list {
      visibility: visible !important;
      translate: 0 0;
    }
    nav > :global(*) {
      width: auto;
    }
    .veil {
      display: block;
      position: fixed;
      z-index: 19;
      inset: 0;
      background: #0000004d;
      cursor: default;
    }
    .room {
      margin: 8px 12px 16px;
    }
  }
  @media (max-width: 760px) {
    .studio,
    .studio:not(.bare) {
      --gap: 0px;
      grid-template: 96px minmax(0, 1fr) calc(78px + env(safe-area-inset-bottom)) / minmax(0, 1fr);
      grid-template-areas: "top" "main" "side";
    }
    .studio.sheet {
      grid-template-rows: 52px minmax(0, 1fr) 48dvh;
    }
    .studio.bare {
      grid-template: 96px minmax(0, 1fr) 0px / minmax(0, 1fr);
      grid-template-areas: "top" "main" "side";
    }
    header {
      grid-template: 52px 44px / minmax(0, 1fr) auto;
      gap: 0;
      padding: 0 8px;
    }
    .view {
      grid-area: 2 / 1 / 3 / 3;
      justify-content: space-between;
      padding: 0 4px;
    }
    .right {
      grid-area: 1 / 2;
    }
    .copy {
      display: none;
    }
    .sheet :is(.view, .dock) {
      display: none;
    }
    .left {
      gap: 6px;
    }
    .back,
    .pick {
      height: 40px;
    }
    .back::after,
    .pick::after {
      content: "";
      position: absolute;
      inset: -2px 0;
    }
    .back,
    .pick {
      position: relative;
    }
    .back {
      width: 40px;
      padding: 0 0 0 11px;
      overflow: clip;
      overflow-clip-margin: 4px;
      font-size: 0;
    }
    .pick img {
      display: none;
    }
    .pick {
      gap: 4px;
      padding: 0 9px 0 13px;
    }
    .needs {
      right: 8px;
      bottom: calc(86px + env(safe-area-inset-bottom));
      width: auto;
      left: 8px;
      font-size: 14px;
    }
    .needs :is(a, button) {
      min-height: 44px;
      align-content: center;
    }
    .needs button {
      width: 44px;
      margin: -8px -6px 0 -6px;
    }
    h1 {
      font-size: 15px;
    }
    .room {
      margin: 6px 12px 12px;
    }
    .dock {
      margin: 0 8px 8px;
      padding: 8px 12px 10px;
    }
    aside.card {
      border-radius: 16px 16px 0 0;
      z-index: 1;
    }
    .pull {
      display: block;
      position: relative;
      flex: none;
      height: 22px;
      touch-action: none;
    }
    .pull::before {
      content: "";
      position: absolute;
      top: 8px;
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
    .sheet .closed {
      display: none;
    }
    .lead {
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr);
      gap: 10px;
      padding: 0 16px 8px;
    }
    .tiny {
      display: grid;
      place-items: center;
      height: 40px;
      border-radius: 50%;
      background: var(--ink);
      color: var(--card);
    }
    .sheet footer {
      display: grid;
      padding: 8px 16px calc(10px + env(safe-area-inset-bottom));
    }
  }
  @media (pointer: coarse) {
    .head {
      height: 44px;
      margin-bottom: 2px;
    }
    .small {
      height: 44px;
      padding: 0 10px;
      font-size: 14px;
    }
    .from {
      height: 48px;
      font-size: 14px;
    }
  }
</style>
