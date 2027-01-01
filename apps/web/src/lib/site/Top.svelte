<script lang="ts">
  // what this is, and the switch, big enough to play with
  import { onMount } from "svelte";
  import Button from "$lib/kit/Button.svelte";
  import Sky from "$lib/kit/Sky.svelte";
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
  <h1 class="title">Theme switches<br />for your site</h1>
  <div class="toy" bind:this={toy}><Sky big /></div>
  <div class="on">
    <span>{stage.e.name}</span>
    <Button size="s" icon="dice" onclick={swap}>Another one</Button>
  </div>
  <div class="do">
    <Button kind="main" size="l" href="#components">Browse components</Button>
    <Button size="l" icon="get" href="/themequake.zip" download>Download all</Button>
  </div>
</section>

<style>
  section {
    display: grid;
    justify-items: center;
    padding: clamp(28px, 7svh, 76px) 0 clamp(56px, 11svh, 112px);
    text-align: center;
  }
  h1 {
    font-size: clamp(46px, 6vw, 88px);
    line-height: 1;
    letter-spacing: -0.045em;
  }
  .toy {
    width: min(100%, 400px);
    margin-top: clamp(28px, 5svh, 48px);
  }
  .on {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 18px;
    font-size: 15px;
    font-weight: 550;
  }
  .do {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: clamp(28px, 5svh, 48px);
  }
</style>
