<script lang="ts">
  // the one thing that is always there: what is loaded, play, and the whole effect under your finger
  import { effects } from "$lib/effects";
  import Button from "$lib/kit/Button.svelte";
  import Icon from "$lib/kit/Icon.svelte";
  import Strip from "$lib/kit/Strip.svelte";
  import { stage } from "$lib/stage.svelte";

  let open = $state(false);
  let box: HTMLDivElement;
  function choose(id: string) {
    open = false;
    stage.pick(id);
  }
  function keys(e: KeyboardEvent) {
    const el = e.target as HTMLElement;
    if (e.key === "Escape") {
      if (open) open = false;
      else stage.drop();
      return;
    }
    if (el.closest("input, textarea")) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      if (stage.panel) (e.preventDefault(), stage.back(e.shiftKey ? 1 : -1));
    } else if (e.key === " " && stage.studio && !el.closest("button, a, [role=slider]")) (e.preventDefault(), stage.toggle());
  }
</script>

<svelte:window onkeydown={keys} onpointerdown={(e) => open && !box.contains(e.target as Node) && (open = false)} />

<div class="dock" class:beside={stage.panel} data-afterdark bind:this={box}>
  {#if open}
    <div class="menu" role="group" aria-label="Effects">
      {#each effects as e (e.id)}
        <button class="card" class:on={e.id === stage.id} aria-pressed={e.id === stage.id} onclick={() => choose(e.id)}>
          <img src="/stills/{e.id}.webp" alt="" width="960" height="600" />{e.name}
        </button>
      {/each}
    </div>
  {/if}
  <button class="now" aria-expanded={open} aria-label="Effect: {stage.e.name}. Choose another" onclick={() => (open = !open)}>
    <img src="/stills/{stage.id}.webp" alt="" width="960" height="600" /><span>{stage.e.name}</span><i class:up={open}><Icon name="down" size={16} /></i>
  </button>
  <Button kind="main" icon={stage.running ? "pause" : "play"} aria-label={stage.running ? "Hold it there" : stage.held ? "Let it finish" : "Play on this page"} onclick={() => stage.toggle()} />
  <div class="line"><Strip id={stage.id} name={stage.e.name} tall="40px" live /></div>
  <Button kind={stage.loop ? "soft" : "bare"} icon="loop" on={stage.loop} aria-label="Keep going back and forth" class="loop" onclick={() => { stage.loop = !stage.loop; if (stage.loop && !stage.running) stage.play(); }} />
  <Button kind="soft" icon="tune" on={stage.panel} aria-label="Customize" onclick={() => (stage.panel = !stage.panel)} />
</div>

<style>
  .dock {
    position: fixed;
    z-index: 2147483200;
    left: 50%;
    bottom: calc(18px + env(safe-area-inset-bottom));
    translate: -50%;
    display: flex;
    align-items: center;
    gap: 8px;
    width: min(720px, calc(100vw - 32px));
    padding: 8px;
    border-radius: 20px;
    background: var(--raised);
    box-shadow: var(--float);
    transition: left 0.5s var(--ease);
  }
  .line {
    flex: 1;
    min-width: 0;
    padding: 0 4px;
  }
  .now {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    width: 186px;
    padding: 0 8px 0 4px;
    border-radius: 12px;
    font-weight: 580;
    text-align: left;
    transition: background-color 0.14s;
  }
  .now:hover,
  .now[aria-expanded="true"] {
    background: var(--soft);
  }
  .now img {
    width: 46px;
    height: 32px;
    object-fit: cover;
    border-radius: 9px;
  }
  .now span {
    flex: 1;
    white-space: nowrap;
  }
  .now i {
    color: var(--muted);
    transition: rotate 0.4s var(--spring);
    rotate: 180deg;
  }
  .now .up {
    rotate: 0deg;
  }
  .menu {
    position: absolute;
    left: 0;
    bottom: calc(100% + 10px);
    width: 100%;
    max-height: calc(100dvh - 120px);
    overflow: auto;
    overscroll-behavior: contain;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    padding: 8px;
    border-radius: 20px;
    background: var(--raised);
    box-shadow: var(--float);
    transform-origin: 90px 100%;
    animation: up 0.42s var(--spring);
  }
  @keyframes up {
    from {
      opacity: 0;
      transform: scale(0.94) translateY(8px);
    }
  }
  .card {
    padding: 6px 6px 8px;
    border-radius: 15px;
    font-size: 14px;
    font-weight: 540;
    text-align: left;
    transition: background-color 0.14s, scale 0.35s var(--spring);
  }
  .card img {
    width: 100%;
    height: auto;
    border-radius: 10px;
    margin-bottom: 7px;
  }
  .card:hover {
    background: var(--soft);
  }
  .card:active {
    scale: 0.97;
  }
  .card.on {
    background: var(--lamp);
    color: #0b0e1a;
  }
  @media (min-width: 1100px) {
    .beside {
      left: calc(50% - 170px);
    }
  }
  @media (max-width: 640px) {
    .dock {
      width: calc(100vw - 20px);
      bottom: calc(10px + env(safe-area-inset-bottom));
      gap: 6px;
    }
    .now {
      width: auto;
      padding-right: 2px;
      gap: 2px;
    }
    .now span,
    .dock :global(.loop) {
      display: none;
    }
    .menu {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .menu {
      animation: none;
    }
  }
</style>
