<script lang="ts">
  // the code on GitHub, and how many people starred it. asks again every minute while someone is looking
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import Icon from "$lib/kit/Icon.svelte";
  import { source } from "$lib/repo";

  let fresh = $state<number | null>(null);
  const stars = $derived<number | null>(fresh ?? page.data.stars ?? null);
  const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

  onMount(() => {
    const ask = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/stars");
        if (r.ok) fresh = (await r.json()).stars ?? fresh;
      } catch {
        // no count is fine, the link still works
      }
    };
    ask();
    const again = setInterval(ask, 60_000);
    document.addEventListener("visibilitychange", ask);
    return () => (clearInterval(again), document.removeEventListener("visibilitychange", ask));
  });
</script>

<a href={source} target="_blank" rel="noreferrer" aria-label={stars === null ? "The code on GitHub" : `The code on GitHub, ${stars} ${stars === 1 ? "star" : "stars"}`}>
  <Icon name="github" />
  {#if stars !== null}<span class="star"><Icon name="star" size={16} /></span>{#key stars}<span class="n" class:long={stars > 999}>{short.format(stars)}</span>{/key}{/if}
</a>

<style>
  a {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 40px;
    padding: 0 12px;
    border-radius: 8px;
    background: var(--soft);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    transition: background-color 0.15s, color 0.15s, scale 0.35s var(--spring);
  }
  a:hover {
    background: var(--lamp);
    color: var(--on);
  }
  a:active {
    scale: 0.96;
  }
  .star {
    display: flex;
    margin-left: 4px;
    transition: rotate 0.5s var(--spring);
  }
  a:hover .star {
    rotate: 72deg;
  }
  .n {
    animation: up 0.4s var(--spring);
  }
  @keyframes up {
    from {
      translate: 0 6px;
    }
  }
  @media (max-width: 760px) {
    a {
      height: 48px;
      padding: 0 10px;
      gap: 4px;
    }
    .star {
      margin-left: 2px;
    }
  }
  /* no room for more than three figures next to the bar */
  @media (max-width: 430px) {
    a {
      padding: 0 9px;
    }
    .star,
    .long {
      display: none;
    }
  }
  @media (max-width: 374px) {
    .n {
      display: none;
    }
  }
</style>
