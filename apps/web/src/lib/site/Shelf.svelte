<script lang="ts">
  // every effect, filed by kind. a block of colour for each kind, and rows that open like a lid to show the film
  import { effects, sets, type SetId } from "$lib/effects";
  import Film from "$lib/site/Film.svelte";
  import { paints } from "$lib/site/paints";
  import { stage } from "$lib/stage.svelte";

  let { set, onset }: { set: SetId; onset: (v: SetId) => void } = $props();
  // what stands for each kind. a kind without a picture is just its colour
  const faces: Record<string, string> = { heroes: "shield", animals: "rabbit", space: "rock", light: "prism", things: "car" };
  const kinds = sets.filter((s) => s.id !== "all").map((s, i) => ({ ...s, paint: paints[i % paints.length]!, many: effects.filter((e) => e.set === s.id).length }));
  const rows = $derived(effects.filter((e) => e.set === set));
  const kind = $derived(kinds.find((k) => k.id === set)!);
  let pick = $state("");
  const on = $derived(rows.some((e) => e.id === pick) ? pick : rows[0]?.id);
</script>

<section id="all" class="other" style:--paint={kind.paint}>
  <img class="hang" src="/cuts/chimp.webp" alt="" />
  <h2 class="serif">All {effects.length} ways to lose a page</h2>
  <div class="two">
    <div class="rail" role="group" aria-label="Kinds of effect">
      {#each kinds as k (k.id)}
        <button style:--paint={k.paint} aria-pressed={k.id === set} onclick={() => onset(k.id)}><span>{String(k.many).padStart(2, "0")}</span>{#if faces[k.id]}<img src="/cuts/{faces[k.id]}.webp" alt="" />{/if}<b>{k.name}</b></button>
      {/each}
    </div>
    <ul>
      {#each rows as e (e.id)}
        <li class:on={on === e.id}>
          <button onpointerenter={() => ((pick = e.id), stage.near(e))} onfocus={() => (pick = e.id)} onclick={(ev) => stage.show(e.id, ev)} aria-label="Play {e.name} on this page">
            <span class="film">{#if on === e.id}<Film id={e.id} soon at={e.best * e.fx.seconds} />{/if}</span>
            <span class="lid">
              <span class="name serif">{e.name}</span>
              <span class="line">{e.line}</span>
              <span class="s">{e.fx.seconds.toFixed(1)} s</span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
  </div>
</section>

<style>
  section {
    position: relative;
    padding: clamp(64px, 11svh, 112px) var(--edge) clamp(72px, 12svh, 120px);
    background: var(--ground);
    color: var(--ink);
  }
  /* holds on to the edge of the section, feet over the first film */
  .hang {
    position: absolute;
    z-index: 2;
    top: -12px;
    right: 9vw;
    height: clamp(190px, 27vw, 440px);
    pointer-events: none;
    transform-origin: 50% 0;
    animation: sway 3.4s ease-in-out infinite alternate;
    filter: drop-shadow(0 18px 16px #0004);
  }
  @keyframes sway {
    from {
      rotate: -4deg;
    }
    to {
      rotate: 5deg;
    }
  }
  h2 {
    font-size: clamp(46px, 8vw, 136px);
    line-height: 0.9;
    letter-spacing: -0.05em;
    max-width: 8em;
    text-wrap: balance;
    margin-bottom: clamp(40px, 7svh, 72px);
  }
  .two {
    display: grid;
    grid-template-columns: 210px minmax(0, 1fr);
    gap: 10px;
    align-items: stretch;
  }
  .rail {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .rail button {
    position: relative;
    overflow: hidden;
    flex: 1 1 64px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 64px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--paint);
    color: #16160f;
    text-align: left;
    transition: flex-grow 0.5s var(--spring);
  }
  .rail img {
    position: absolute;
    right: 10px;
    top: 42%;
    height: 64%;
    max-width: 66%;
    object-fit: contain;
    translate: 0 -50%;
    transition: rotate 0.5s var(--spring), scale 0.5s var(--spring);
  }
  .rail button:hover img {
    rotate: -6deg;
    scale: 1.08;
  }
  .rail [aria-pressed="true"] img {
    height: 60%;
    max-width: 86%;
    top: 44%;
  }
  .rail span,
  .rail b {
    position: relative;
    z-index: 1;
  }
  .rail button:hover {
    flex-grow: 1.5;
  }
  .rail button[aria-pressed="true"] {
    flex-grow: 3.6;
  }
  .rail b {
    font-weight: 400;
    font-size: 14px;
  }
  .rail [aria-pressed="true"] b {
    font: 300 30px/1 var(--serif);
    letter-spacing: -0.035em;
  }
  ul {
    display: grid;
    align-content: start;
    gap: 8px;
  }
  li button {
    position: relative;
    display: block;
    width: 100%;
    text-align: left;
    perspective: 900px;
  }
  .film {
    position: relative;
    display: block;
    height: 0;
    margin: 0 14px;
    border-radius: 10px 10px 0 0;
    overflow: hidden;
    transition: height 0.5s var(--ease);
  }
  .on .film {
    height: clamp(180px, 22vw, 330px);
  }
  .lid {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) 52px;
    align-items: center;
    gap: 20px;
    min-height: 92px;
    padding: 14px 24px;
    border-radius: 10px;
    background: var(--soft);
    transform-origin: 50% 100%;
    transition: transform 0.5s var(--spring), background-color 0.2s, color 0.2s;
  }
  /* the lid lies back, so its far edge tucks in under the film */
  .on .lid {
    background: var(--paint);
    color: #16160f;
    transform: rotateX(14deg);
  }
  .name {
    font-size: clamp(32px, 3.4vw, 56px);
    line-height: 1;
  }
  .line {
    text-wrap: pretty;
  }
  .s {
    text-align: right;
    white-space: nowrap;
  }
  @media (max-width: 860px) {
    .two {
      grid-template-columns: minmax(0, 1fr);
      gap: 14px;
    }
    .rail {
      flex-direction: row;
      margin: 0 calc(var(--edge) * -1);
      padding: 0 var(--edge);
      overflow-x: auto;
      scrollbar-width: none;
    }
    .rail button,
    .rail button[aria-pressed="true"] {
      flex: none;
      min-width: 148px;
      min-height: 92px;
    }
    .rail [aria-pressed="true"] b {
      font-size: 26px;
    }
    .rail img,
    .rail [aria-pressed="true"] img {
      top: 38%;
      height: 62%;
      max-width: 60%;
    }
    .hang {
      right: 32px;
    }
    .on .film {
      height: 48vw;
      margin: 0 8px;
    }
    .lid {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 6px 12px;
      padding: 16px;
    }
    .line {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hang {
      animation: none;
    }
  }
</style>
