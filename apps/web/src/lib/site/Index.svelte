<script lang="ts">
  // every effect by name. the picture beside the list shows the one you are on
  import { effects } from "$lib/effects";
  import Film from "$lib/site/Film.svelte";
  import { stage } from "$lib/stage.svelte";

  let on = $state(effects[0]!);
  function look(e: typeof on) {
    on = e;
    stage.near(e);
  }
</script>

<section id="all">
  <div class="side">
    <h2 class="serif">All {effects.length} of them</h2>
    <div class="film" aria-hidden="true">{#key on.id}<Film id={on.id} soon at={on.best * on.fx.seconds} />{/key}</div>
  </div>
  <ol>
    {#each effects as e, i (e.id)}
      <li>
        <button class:on={on.id === e.id} onpointerenter={() => look(e)} onfocus={() => look(e)} onclick={(ev) => stage.show(e.id, ev)} aria-label="Play {e.name} on this page">
          <span class="n">{String(i + 1).padStart(2, "0")}</span>
          <img src="/films/{e.id}.webp" alt="" width="96" height="54" loading="lazy" />
          <span class="name serif">{e.name}</span>
          <span class="line">{e.line}</span>
          <span class="s">{e.fx.seconds.toFixed(1)} s</span>
        </button>
      </li>
    {/each}
  </ol>
</section>

<style>
  section {
    display: grid;
    grid-template-columns: 5fr 7fr;
    gap: 16px;
  }
  .side {
    position: sticky;
    top: 96px;
    align-self: start;
  }
  h2 {
    font-size: clamp(38px, 4.2vw, 68px);
    line-height: 1.02;
  }
  .film {
    position: relative;
    margin-top: 32px;
    aspect-ratio: 16 / 9;
    border-radius: 8px;
    overflow: hidden;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    border-top: 1px solid var(--line);
  }
  li:last-child {
    border-bottom: 1px solid var(--line);
  }
  button {
    display: grid;
    grid-template-columns: 34px minmax(150px, 2fr) 3fr 44px;
    align-items: center;
    gap: 16px;
    width: 100%;
    min-height: 66px;
    padding: 8px 12px;
    text-align: left;
    color: var(--muted);
  }
  .on {
    background: var(--lamp);
    color: var(--on);
  }
  img {
    display: none;
  }
  .name {
    font-size: 30px;
    line-height: 1.1;
    color: var(--ink);
  }
  .on .name {
    color: inherit;
  }
  .line {
    text-wrap: pretty;
  }
  .s {
    text-align: right;
    white-space: nowrap;
  }
  @media (max-width: 980px) {
    section {
      grid-template-columns: minmax(0, 1fr);
      gap: 28px;
    }
    .side {
      position: static;
    }
    .film,
    .n,
    .s {
      display: none;
    }
    button {
      grid-template-columns: 96px 1fr;
      gap: 2px 14px;
      padding: 10px 0;
    }
    .on {
      background: none;
      color: var(--muted);
    }
    .on .name {
      color: var(--ink);
    }
    img {
      display: block;
      grid-row: 1 / 3;
      width: 96px;
      height: 54px;
      border-radius: 4px;
      object-fit: cover;
    }
    .name {
      align-self: end;
      font-size: 25px;
    }
    .line {
      align-self: start;
      font-size: 12px;
      line-height: 1.4;
    }
  }
</style>
