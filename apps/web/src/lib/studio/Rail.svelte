<script lang="ts">
  // every effect with its picture, so you see what you will get. point at one and it plays
  import { cards } from "$lib/cards";
  import { effects, sets } from "$lib/effects";
  import Icon from "$lib/kit/Icon.svelte";
  import { tiles } from "$lib/tiles";
  import type { Editor } from "./editor.svelte";

  let { ed, onpick }: { ed: Editor; onpick?: () => void } = $props();
  let find = $state("");
  let over = $state("");
  let wait = 0;
  const list = $derived(effects.filter((e) => `${e.name} ${e.line}`.toLowerCase().includes(find.trim().toLowerCase())));
  const aim = (id: string) => (clearTimeout(wait), (wait = window.setTimeout(() => ((over = id), id && ed.eye(id)), id ? 140 : 0)));
  const start = (el: HTMLElement) => {
    if (el.getAttribute("aria-current")) el.scrollIntoView({ block: "center" });
  };
</script>

<div class="rail">
  <label><Icon name="search" size={16} /><input type="search" placeholder="Find an effect" aria-label="Find an effect" bind:value={find} onkeydown={(e) => e.stopPropagation()} /></label>
  <ul>
    {#each list as e (e.id)}
      <li>
        <button aria-current={e.id === ed.id || undefined} title={e.line} {@attach start} onpointerenter={(ev) => ev.pointerType === "mouse" && aim(e.id)} onpointerleave={() => aim("")} onclick={() => (ed.load(e.id), onpick?.())}>
          <span><img src="{tiles}{e.id}.webp" alt="" loading="lazy" decoding="async" />{#if over === e.id && cards[e.id]?.film !== false}<video src="{tiles}{e.id}.mp4" autoplay muted loop playsinline></video>{/if}</span>
          <em>{e.name}<small>{sets.find((s) => s.id === e.set)?.name}</small></em>
        </button>
      </li>
    {:else}<li class="none">Nothing called “{find.trim()}”</li>{/each}
  </ul>
</div>

<style>
  .rail {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
  }
  label {
    display: flex;
    align-items: center;
    gap: 9px;
    flex: none;
    height: 36px;
    margin: 10px 10px 8px;
    padding: 0 10px;
    border-radius: 8px;
    background: var(--soft);
    color: var(--muted);
  }
  label:focus-within {
    color: var(--ink);
    box-shadow: 0 0 0 1.5px var(--ring);
  }
  input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    outline: none;
    color: var(--ink);
  }
  input::placeholder {
    color: var(--muted);
  }
  ul {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    padding: 0 8px 16px;
  }
  li {
    content-visibility: auto;
    contain-intrinsic-size: auto 52px;
  }
  button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 5px;
    border-radius: 9px;
    color: var(--muted);
    text-align: left;
    transition: background-color 0.12s, color 0.12s;
  }
  button:hover {
    color: var(--ink);
    background: var(--soft);
  }
  button:active {
    background: var(--press);
  }
  button:focus-visible {
    outline-offset: -2px;
  }
  [aria-current] {
    color: var(--ink);
    background: var(--soft);
  }
  span {
    position: relative;
    flex: none;
    width: 56px;
    aspect-ratio: 4 / 3;
    border-radius: 6px;
    overflow: hidden;
    background: var(--press);
  }
  [aria-current] span {
    box-shadow: 0 0 0 2px var(--soft), 0 0 0 3.5px var(--ring);
  }
  img,
  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  em {
    min-width: 0;
    font-style: normal;
    line-height: 1.35;
  }
  small {
    display: block;
    font-size: 12px;
    color: var(--muted);
  }
  /* over the page there is room for bigger pictures */
  @media (max-width: 1280px) {
    span {
      width: 78px;
      aspect-ratio: 16 / 9;
    }
  }
  .none {
    padding: 20px 8px;
    color: var(--muted);
  }
</style>
