<script lang="ts">
  import { page } from "$app/state";
  import Button from "$lib/kit/Button.svelte";
  import Logo from "$lib/kit/Logo.svelte";
</script>

<svelte:head><title>{page.status}: Themequake</title></svelte:head>

<main>
  <a class="serif" href="/"><Logo size={22} />Themequake</a>
  <div>
    <h1 class="serif">{page.status === 404 ? "There is no page here" : "Something broke on our side"}</h1>
    <p>{page.status === 404 ? "The address may be wrong, or the page has moved." : "Try again in a moment."}</p>
    <Button kind="main" size="l" href="/#components" icon="grid">Browse components</Button>
  </div>
</main>

<style>
  main {
    display: grid;
    grid-template-rows: auto 1fr;
    min-height: 100svh;
    padding: 12px var(--edge) 15svh;
  }
  a {
    display: flex;
    align-items: center;
    gap: 9px;
    height: 40px;
    font-size: 26px;
  }
  div {
    display: grid;
    justify-items: start;
    align-content: center;
  }
  h1 {
    font-size: clamp(46px, 6.6vw, 112px);
    line-height: 0.94;
    letter-spacing: -0.05em;
  }
  p {
    margin: 20px 0 28px;
    color: var(--muted);
  }
</style>
