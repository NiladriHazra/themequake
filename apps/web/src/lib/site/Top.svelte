<script lang="ts">
  // what this is, and the switch, big enough to play with
  import { onMount } from "svelte";
  import Button from "$lib/kit/Button.svelte";
  import Sky from "$lib/kit/Sky.svelte";
  import { effects } from "$lib/effects";
  import { stage } from "$lib/stage.svelte";

  let { onsight, swap }: { onsight: (seen: boolean) => void; swap: () => void } = $props();
  let toy: HTMLElement;
  onMount(() => {
    const eye = new IntersectionObserver(([x]) => onsight(x!.isIntersecting), { rootMargin: "-90px 0px 0px" });
    eye.observe(toy);
    return () => eye.disconnect();
  });
</script>

<section>
  <div class="say">
    <h1 class="serif">Theme switch components for your site</h1>
    <p>{effects.length} ways to go from light to dark. Pick one, copy the code and keep your own button.</p>
    <div class="do">
      <Button kind="main" size="l" icon="grid" href="#components">Browse components</Button>
      <Button size="l" icon="get" href="/themequake.zip" download>Download all</Button>
    </div>
  </div>
  <div class="toy" bind:this={toy}>
    <Sky big />
    <div class="on">
      <p><span>On the switch</span>{stage.e.name}</p>
      <Button kind="bare" size="s" icon="dice" onclick={swap}>Another one</Button>
    </div>
  </div>
</section>

<style>
  section {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: center;
    gap: 48px clamp(32px, 6vw, 110px);
    padding: clamp(36px, 8svh, 88px) 0 clamp(56px, 11svh, 112px);
  }
  h1 {
    font-size: clamp(46px, 6.6vw, 112px);
    line-height: 0.94;
    letter-spacing: -0.05em;
    text-wrap: balance;
  }
  .say p {
    margin: clamp(18px, 3svh, 28px) 0 clamp(20px, 3.4svh, 32px);
    max-width: 38em;
    font-size: 14px;
    color: var(--muted);
    text-wrap: pretty;
  }
  .do {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .on {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
    padding: 0 4px 0 clamp(16px, 2.4vw, 36px);
  }
  .on p {
    display: grid;
    font-size: 15px;
    line-height: 1.4;
  }
  .on span {
    font-size: 12.5px;
    color: var(--muted);
  }
  @media (max-width: 860px) {
    section {
      grid-template-columns: minmax(0, 1fr);
      padding-top: 24px;
    }
    .toy {
      max-width: 460px;
    }
  }
</style>
