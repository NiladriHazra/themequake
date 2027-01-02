<script lang="ts">
  // an effect over a small page of its own. at rest it hangs in its best moment, and when it is its turn it goes on from
  // exactly there, all the way round, and stops where it began
  import { onMount } from "svelte";
  import { calm } from "$themequake/core/page.js";
  import { turn as later } from "$themequake/core/queue.js";
  import { cards, moment } from "$lib/cards";
  import { find } from "$lib/effects";
  import { done, hush, point, seen } from "$lib/reel";
  import Cover from "$lib/site/Cover.svelte";
  import { tiles } from "$lib/tiles";
  import { stage } from "$lib/stage.svelte";

  let { id, soon = false, turn = true, ahead = false, onready }: { id: string; soon?: boolean; /** Its turn may come next, so have the film here already. */ ahead?: boolean; /** It may play when it is on screen. */ turn?: boolean; /** Enough of the film is here, or it will never come. */ onready?: () => void } = $props();
  let film: HTMLVideoElement;
  // over the picture only while it shows the very same frame or has gone on from there, so the two never mix
  let live = $state(false);
  let over = false;
  let start = 0;
  let round = false;
  let going = false;

  const [FPS, REST] = [60, 0.45];
  const beat = (film: HTMLVideoElement, f: (at: number) => void) =>
    film.requestVideoFrameCallback ? film.requestVideoFrameCallback((_, m) => f(m.mediaTime)) : requestAnimationFrame(() => f(film.currentTime));
  // to the frame that the picture was taken from. the middle of it, so that no rounding lands on its neighbour
  const home = () =>
    new Promise<unknown>((ok) => {
      const e = find(id)!;
      const move = Math.round((cards[id]?.film || e.fx.seconds) * FPS);
      start = (Math.round(moment(id, e.best, stage.x > 0.5) * move) + (stage.x > 0.5 ? move + Math.round(REST * FPS) : 0) + 0.5) / FPS;
      film.addEventListener("seeked", ok, { once: true });
      film.currentTime = start;
    });
  async function begin() {
    if (!going || live) return;
    await home();
    if (!going) return;
    live = true;
    // it stands still on that frame until it has covered the picture
    setTimeout(() => going && (film.play().catch(() => {}), beat(film, look)), 90);
  }
  const self = {
    /** How far it is from the middle of the window, where people look and press. */
    off() {
      const b = film.getBoundingClientRect();
      return Math.hypot(b.x + b.width / 2 - innerWidth / 2, b.y + b.height / 2 - innerHeight / 2);
    },
    play() {
      if (going) return;
      going = true;
      round = false;
      if (film.readyState > 0) begin();
      // on its way already? then asking again would only start it over
      else if (film.networkState !== HTMLMediaElement.NETWORK_LOADING) film.load();
    },
    stop() {
      going = live = false;
      film.pause();
    },
  };
  // once round and back on the frame of the picture: rest there, unless someone is still pointing at it
  async function look(t: number) {
    if (!going) return;
    if (Math.abs(t - start) > 0.4) round = true;
    else if (round && t >= start - 0.02) {
      round = false;
      if (!over) {
        film.pause();
        await home();
        self.stop();
        return done(self);
      }
    }
    beat(film, look);
  }

  // no film: the picture is enough, and the others get its turn
  // svelte-ignore state_referenced_locally
  let gone = cards[id]?.film === false;
  const lost = () => ((gone = true), seen(self, false), onready?.());
  // a film is a megabyte or more. the one that plays first comes in a quiet moment once the page is up, the others only when
  // somebody has come down to the films
  let close = $state(false);
  $effect(() => {
    if (close && ahead && !gone && !calm() && film.readyState === 0) (film.preload = "auto"), film.load();
  });
  let inside = $state(false);
  $effect(() => seen(self, inside && turn));

  onMount(() => {
    if (gone) onready?.();
    if (calm()) return;
    const thrift = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (turn && ahead && !thrift) later(() => void (close = true), 4);
    const e = find(id)!;
    const eye = new IntersectionObserver(([x]) => (stage.sight(self, x!.intersectionRatio > 0.6 ? e : null), (inside = !gone && x!.intersectionRatio > 0.6)), { threshold: [0, 0.6, 0.61] });
    eye.observe(film);
    // those beside it lie outside the window, but they are close as soon as it is
    const door = new IntersectionObserver(([x]) => x!.isIntersecting && ((close = true), door.disconnect()));
    door.observe(film.closest("ul") ?? film);
    const host = film.closest("button");
    // a finger has no hover. there they only take turns, and a tap plays the real thing
    const aim = (ev: Event) => {
      if (gone) return;
      if (ev.type === "pointerenter" ? !turn : !over) return;
      over = ev.type === "pointerenter";
      point(self, over);
    };
    const mouse = matchMedia("(hover: hover)").matches;
    if (mouse) for (const k of ["pointerenter", "pointerleave"]) host?.addEventListener(k, aim);
    return () => {
      eye.disconnect();
      door.disconnect();
      stage.sight(self, null);
      seen(self, false);
      if (over) point(self, false);
      for (const k of ["pointerenter", "pointerleave"]) host?.removeEventListener(k, aim);
    };
  });
  const busy = $derived(stage.running || stage.held);
  $effect(() => hush(busy));
</script>

<Cover {id} {soon} />
<!-- left out of the picture an effect starts from: what is under it is what the page comes back to -->
<video data-themequake bind:this={film} class:live src="{tiles}{id}.mp4" onerror={lost} muted loop playsinline preload="none" disablepictureinpicture tabindex="-1" aria-hidden="true" onloadedmetadata={begin} oncanplaythrough={onready}></video>

<style>
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.09s linear;
  }
  .live {
    opacity: 1;
  }
</style>
