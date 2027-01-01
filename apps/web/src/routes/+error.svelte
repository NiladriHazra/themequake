<script lang="ts">
  import { page } from "$app/state";
  import Button from "$lib/kit/Button.svelte";
</script>

<svelte:head><title>{page.status}: something already happened to this page</title></svelte:head>

<main>
  <b class="serif" aria-hidden="true">{page.status}</b>
  <img src="/cuts/leap.webp" alt="" />
  <div>
    <h1 class="serif">{page.status === 404 ? "Something already happened to this page" : "That one broke for real"}</h1>
    <Button kind="main" size="l" href="/">Back to one that is still whole</Button>
  </div>
</main>

<style>
  main {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 100svh;
    padding: 24px;
    background: #ff9ecb;
    color: #16160f;
    overflow: hidden;
  }
  b {
    font-size: min(46vw, 76svh);
    line-height: 0.85;
    letter-spacing: -0.07em;
    padding-top: 0.1em;
  }
  img {
    position: absolute;
    right: 4vw;
    bottom: 10svh;
    width: min(38vw, 90svh);
    filter: drop-shadow(0 24px 20px #0003);
  }
  div {
    position: relative;
    display: grid;
    justify-items: start;
    gap: 20px;
  }
  h1 {
    font-size: clamp(36px, 5vw, 84px);
    line-height: 0.95;
    letter-spacing: -0.04em;
    max-width: 10em;
    text-wrap: balance;
  }
  @media (max-width: 760px) {
    img {
      bottom: 38svh;
      width: 68vw;
    }
  }
</style>
