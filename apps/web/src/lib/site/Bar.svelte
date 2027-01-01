<script lang="ts">
  // where to go and the theme switch, which stay with you, and the effect that switch is loaded with
  import Logo from "$lib/kit/Logo.svelte";
  import Switch from "$lib/kit/Switch.svelte";
  import { stage } from "$lib/stage.svelte";
</script>

<header>
  <nav aria-label="Main">
    <a class="home" href="/" aria-label="Themequake"><Logo size={20} /></a>
    <a href="#effects">Effects</a>
    <a href="#install">Install</a>
    <Switch />
  </nav>
  <a class="brand serif" href="/"><Logo size={24} />Themequake</a>
  {#if !stage.panel}
    <button class="next" onclick={(ev) => stage.show(stage.id, ev)}>
      <span class="what"><span class="dot"></span>On the switch</span>
      <span class="name">{stage.e.name}</span>
      <img class="day" src="/films/{stage.id}.webp" alt="" width="96" height="54" />
      <img class="night" src="/films/{stage.id}-night.webp" alt="" width="96" height="54" />
    </button>
  {/if}
</header>

<style>
  nav {
    position: fixed;
    z-index: 10;
    top: var(--edge);
    left: var(--edge);
    display: flex;
    align-items: center;
    padding: 4px;
    border-radius: 8px;
    background: var(--bar);
    backdrop-filter: blur(40px) saturate(1.4);
  }
  nav a {
    display: flex;
    align-items: center;
    height: 40px;
    padding: 0 16px;
    border-radius: 6px;
    transition: background-color 0.15s;
  }
  nav a:hover {
    background: var(--bar);
  }
  .home {
    display: none;
  }
  .brand {
    position: absolute;
    top: calc(var(--edge) + 4px);
    left: 50%;
    translate: -50% 0;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 40px;
    font-size: 30px;
  }
  .next {
    position: absolute;
    top: var(--edge);
    right: var(--edge);
    display: grid;
    grid-template-columns: 1fr 96px;
    grid-template-rows: auto 1fr;
    column-gap: 20px;
    width: 288px;
    padding: 10px;
    border-radius: 8px;
    background: var(--soft);
    text-align: left;
    transition: scale 0.35s var(--spring);
  }
  .next:active {
    scale: 0.975;
  }
  .what {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--lamp);
    box-shadow: 0 0 0 1px #3333;
  }
  .name {
    align-self: end;
  }
  img {
    grid-area: 1 / 2 / 3 / 3;
    width: 96px;
    height: 54px;
    border-radius: 4px;
    object-fit: cover;
  }
  .night,
  :global(.dark) .day {
    display: none;
  }
  :global(.dark) .night {
    display: block;
  }
  @media (max-width: 980px) {
    .home {
      display: flex;
      padding: 0 12px;
    }
    .brand {
      display: none;
    }
  }
  @media (max-width: 760px) {
    .next {
      display: none;
    }
    nav a:not(.home) {
      padding: 0 12px;
    }
  }
</style>
