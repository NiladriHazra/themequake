<script lang="ts">
  // the theme switch as a small sky, loaded with the effect it names. the sun crosses it and is the moon.
  // it stays out of the picture of the page, so it is in front of the effect and moves with it
  import { stage } from "$lib/stage.svelte";

  const id = $props.id();
  const live = $derived(stage.running || stage.held);
  const ring = (n: number, r: number, off = 0) => Array.from({ length: n }, (_, i) => [Math.cos(((i + off) / n) * Math.PI * 2) * r, Math.sin(((i + off) / n) * Math.PI * 2) * r]);
  const stars = [[22, 17, 4.5], [41, 38, 3], [58, 14, 3.5], [33, 50, 2], [71, 33, 2.2], [12, 36, 2]];
  const spark = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
</script>

<button class="card" class:live data-themequake style:--x={live ? stage.x : undefined} onclick={(ev) => stage.show(stage.id, ev)} aria-label="Switch between light and dark with {stage.e.name}">
  <span class="words">
    <span class="what">{live ? "Turn it round" : "On the switch"}</span>
    {#key stage.id}<span class="name">{stage.e.name}</span>{/key}
  </span>
  <svg viewBox="0 0 132 64" width="132" height="64" aria-hidden="true">
    <defs>
      <clipPath id="{id}c"><rect width="132" height="64" rx="32" /></clipPath>
      <mask id="{id}m" maskUnits="userSpaceOnUse" x="-32" y="-32" width="64" height="64">
        <rect x="-32" y="-32" width="64" height="64" fill="#fff" />
        <g class="bite">
          <circle r="1" />
          {#each ring(12, 0.9) as [x, y]}<circle cx={x} cy={y} r=".27" />{/each}
        </g>
      </mask>
    </defs>
    <g clip-path="url(#{id}c)">
      <rect class="air" width="132" height="64" />
      <g class="stars">{#each stars as [x, y, r], i}<path d={spark(x!, y!, r!)} style:--i={i} />{/each}</g>
      <g class="far"><circle cx="70" cy="62" r="13" /><circle cx="88" cy="55" r="14" /><circle cx="107" cy="58" r="15" /><circle cx="126" cy="50" r="14" /></g>
      <g class="body">
        <g class="lean">
          <g class="rays">{#each ring(12, 1) as [x, y]}<line x1={x! * 24} y1={y! * 24} x2={x! * 28.5} y2={y! * 28.5} />{/each}</g>
          <circle class="disc" r="19.5" mask="url(#{id}m)" />
        </g>
      </g>
      <g class="near"><circle cx="58" cy="70" r="12" /><circle cx="77" cy="66" r="13" /><circle cx="97" cy="68" r="14" /><circle cx="117" cy="62" r="15" /><circle cx="134" cy="60" r="14" /></g>
    </g>
  </svg>
</button>

<style>
  @property --x {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }
  .card {
    --x: 0;
    --n: calc(var(--x) * 100%);
    position: absolute;
    z-index: 2147483100;
    top: var(--edge);
    right: var(--edge);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    min-width: 300px;
    padding: 10px 10px 10px 18px;
    border-radius: 42px;
    background: color-mix(in oklab, #2b2b25 var(--n), #e9e6dc);
    /* the words change over in the middle, or they would be as grey as the card there */
    color: color-mix(in oklab, #fffdf4 clamp(0%, (var(--x) - 0.46) * 1200%, 100%), #12120f);
    text-align: left;
    transition: --x 0.7s var(--ease), scale 0.35s var(--spring);
  }
  :global(.dark) .card {
    --x: 1;
  }
  /* the effect has the page, and this goes exactly as far as it does */
  .live {
    transition: scale 0.35s var(--spring);
  }
  .card:active {
    scale: 0.97;
  }
  .words {
    display: grid;
    gap: 2px;
    padding-left: 4px;
    white-space: nowrap;
  }
  .what {
    opacity: 0.75;
  }
  .name {
    font-size: 17px;
    animation: in 0.45s var(--spring);
  }
  @keyframes in {
    from {
      translate: 0 8px;
    }
  }
  svg {
    flex: none;
    border-radius: 32px;
  }
  .air {
    fill: color-mix(in oklab, #191b3a var(--n), #8ecbff);
  }
  .body {
    transform: translate(calc(32px + var(--x) * 68px), calc(32px - 26px * var(--x) * (1 - var(--x))));
  }
  .lean {
    transition: transform 0.5s var(--spring);
  }
  .disc {
    fill: color-mix(in oklab, #f6f1dc var(--n), #ffd83d);
  }
  .bite {
    transform: translate(calc(30px - var(--x) * 21px), calc(-30px + var(--x) * 22px)) scale(calc(4 + var(--x) * 13));
  }
  .rays {
    stroke: #ffd83d;
    stroke-width: 3.4;
    stroke-linecap: round;
    opacity: calc(1 - var(--x) * 1.6);
    transform: rotate(calc(var(--x) * 200deg)) scale(calc(1 - var(--x) * 0.5));
  }
  .rays line {
    transform-origin: 0 0;
    animation: turn 24s linear infinite;
  }
  @keyframes turn {
    to {
      transform: rotate(360deg);
    }
  }
  .far,
  .near {
    fill: #fff;
    transform: translateY(calc(var(--x) * 46px));
  }
  .far {
    fill: #d6ecff;
    transform: translateY(calc(var(--x) * 34px));
  }
  .near circle,
  .far circle {
    animation: drift 7s ease-in-out infinite alternate;
  }
  .far circle {
    animation-duration: 11s;
    animation-direction: alternate-reverse;
  }
  @keyframes drift {
    from {
      transform: translateX(-3px);
    }
    to {
      transform: translateX(4px);
    }
  }
  .stars {
    fill: #fff6cf;
    opacity: calc(var(--x) * 2 - 1);
    transform: translateY(calc((1 - var(--x)) * -40px));
  }
  .stars path {
    transform-box: fill-box;
    transform-origin: center;
    animation: wink 3.2s ease-in-out calc(var(--i) * -0.7s) infinite;
  }
  @keyframes wink {
    50% {
      transform: scale(0.45) rotate(45deg);
    }
  }
  /* it leans the way it is about to go */
  @media (hover: hover) {
    .card:hover .lean {
      transform: translateX(7px) rotate(20deg) scale(1.06);
    }
    :global(.dark) .card:hover .lean {
      transform: translateX(-7px) rotate(-20deg) scale(1.06);
    }
  }
  .card.live .lean {
    transform: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .card,
    .lean,
    .name,
    .card :is(line, circle, path) {
      transition: none;
      animation: none;
    }
  }
  @media (max-width: 760px) {
    .card {
      display: none;
    }
  }
</style>
