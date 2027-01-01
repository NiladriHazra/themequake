<script lang="ts">
  // an effect cut into 24 stills. they step by like a flip book until you take hold of the strip
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { find } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Seg from "$lib/kit/Seg.svelte";
  import { stage } from "$lib/stage.svelte";

  const COUNT = 24;
  const reel = ["hammerfall", "webspinner", "portal", "symbiote", "zip"].map((id) => find(id)!);
  const items = reel.map((e) => ({ id: e.id, name: e.name }));
  let id = $state(reel[0]!.id);
  let at = $state(0);
  let ready = $state(0);
  let seen = $state(false);
  let playing = $state(true);
  const e = $derived(find(id)!);

  let box: HTMLElement;
  let big: HTMLCanvasElement;
  const small: HTMLCanvasElement[] = $state([]);
  let shots: ImageBitmap[] = [];

  onMount(() => {
    if (calm()) playing = false;
    const eye = new IntersectionObserver(([x]) => (seen = x!.isIntersecting), { rootMargin: "200px" });
    eye.observe(box);
    return () => eye.disconnect();
  });

  // the film runs to night and back, so only its first half is cut up
  async function cut(film: HTMLVideoElement, gone: () => boolean) {
    await new Promise((ok, no) => ((film.onloadeddata = ok), (film.onerror = no)));
    for (let i = 0; i < COUNT && !gone(); i++) {
      await new Promise((ok) => {
        film.onseeked = ok;
        film.currentTime = 0.02 + (i / (COUNT - 1)) * (film.duration / 2 - 0.04);
      });
      const shot = await createImageBitmap(film);
      if (gone()) return shot.close();
      shots[i] = shot;
      const c = small[i]!;
      c.getContext("2d")!.drawImage(shot, 0, 0, c.width, c.height);
      ready = i + 1;
    }
  }
  let want = $state(false);
  $effect(() => {
    if (seen) want = true;
  });
  $effect(() => {
    if (!want) return;
    let over = false;
    const film = document.createElement("video");
    film.muted = true;
    film.preload = "auto";
    film.src = `/films/${id}.mp4`;
    cut(film, () => over).catch(() => {});
    return () => {
      over = true;
      film.removeAttribute("src");
      film.load();
      shots.forEach((s) => s.close());
      shots = [];
      for (const c of small) c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    };
  });
  $effect(() => {
    if (at < ready && shots[at]) big.getContext("2d")!.drawImage(shots[at]!, 0, 0, big.width, big.height);
  });
  $effect(() => {
    if (!playing || !seen || ready < COUNT || stage.running || stage.held) return;
    const beat = setInterval(() => (at = (at + 1) % COUNT), 110);
    return () => clearInterval(beat);
  });
  function pick(next: string) {
    if (next === id) return;
    ready = 0;
    id = next;
    at = playing ? 0 : Math.round(e.best * (COUNT - 1));
  }
  function hold() {
    playing = false;
    stage.tune(id);
    // at either end there is nothing to see, so the panel's own pick of a moment stays
    const x = at / (COUNT - 1);
    if (x > 0.08 && x < 0.95) stage.to(x);
  }
</script>

<section id="frames" bind:this={box}>
  <div class="head">
    <h2 class="serif">Stop it on any frame</h2>
    <p>An effect is a picture of one moment, from day to night. So it can play, run backwards, or wait half way while you look.</p>
  </div>
  <div class="tools">
    <div class="segs"><Seg label="Effect" {items} value={id} onset={pick} /></div>
    <Button size="s" icon={playing ? "pause" : "play"} onclick={() => (playing = !playing)}>{playing ? "Pause" : "Play"}</Button>
    <Button size="s" kind="main" onclick={hold}>Hold this page here</Button>
  </div>
  <div class="screen">
    {#if !ready}<img src="/films/{id}.webp" alt="" />{/if}
    <canvas bind:this={big} class:off={!ready} width="960" height="540" aria-hidden="true"></canvas>
    <span class="count">{String(at + 1).padStart(2, "0")} / {COUNT}</span>
  </div>
  <div class="strip">
    {#each { length: COUNT }, i}
      <span class="cell" class:now={i === at}><canvas bind:this={small[i]} width="160" height="90"></canvas></span>
    {/each}
    <input type="range" min="0" max={COUNT - 1} step="1" value={at} aria-label="Frame of {e.name}, from day to night" onpointerdown={() => (playing = false)} oninput={(ev) => ((playing = false), (at = +ev.currentTarget.value))} />
  </div>
  <div class="ends" aria-hidden="true"><span>Day</span><span>Night</span></div>
</section>

<style>
  .head {
    display: grid;
    grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
    gap: 20px 16px;
    align-items: end;
  }
  h2 {
    font-size: clamp(46px, 8vw, 136px);
    line-height: 0.9;
    letter-spacing: -0.05em;
  }
  p {
    max-width: 46em;
    color: var(--muted);
    text-wrap: pretty;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 44px 0 12px;
  }
  .segs {
    flex: 1;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .screen {
    position: relative;
    /* the strip has to be on screen together with the picture it moves */
    height: clamp(280px, 100svh - 430px, 50vw);
    border-radius: 8px;
    background: var(--soft);
    overflow: hidden;
  }
  .screen canvas,
  .screen img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .off {
    opacity: 0;
  }
  .count {
    position: absolute;
    left: 12px;
    bottom: 12px;
    padding: 6px 9px;
    border-radius: 4px;
    background: var(--lamp);
    color: var(--on);
  }
  .strip {
    position: relative;
    display: flex;
    gap: 3px;
    height: 76px;
    margin-top: 8px;
  }
  .cell {
    flex: 1;
    min-width: 0;
    border-radius: 4px;
    background: var(--soft);
    overflow: hidden;
    transition: flex-grow 0.25s var(--ease);
  }
  .cell canvas {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .now {
    flex-grow: 2.4;
    box-shadow: 0 0 0 2px var(--ground), 0 0 0 4px var(--ring);
    z-index: 1;
  }
  input {
    position: absolute;
    inset: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: ew-resize;
    touch-action: pan-y;
  }
  .strip:has(:focus-visible) {
    outline: 2px solid var(--ring);
    outline-offset: 6px;
    border-radius: 4px;
  }
  .ends {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    color: var(--muted);
  }
  @media (max-width: 760px) {
    .head {
      grid-template-columns: minmax(0, 1fr);
    }
    .tools {
      flex-wrap: wrap;
      margin-top: 28px;
    }
    .segs {
      flex: 1 0 100%;
    }
    .screen {
      height: auto;
      aspect-ratio: 16 / 9;
    }
    .strip {
      gap: 2px;
      height: 56px;
    }
    .cell:nth-child(even):not(.now) {
      display: none;
    }
  }
</style>
