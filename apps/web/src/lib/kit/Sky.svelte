<script lang="ts">
  // the theme switch: a small sky. click it and the effect plays; or take the sun and carry it across yourself, and the page goes with it.
  // the small one stays out of the picture of the page, in front of every effect. the big one is part of the page, so things land on it,
  // and it comes to the front only while you have hold of it
  import { onMount } from "svelte";
  import { stage } from "$lib/stage.svelte";

  let { big = false }: { big?: boolean } = $props();
  const id = $props.id();
  let el: HTMLButtonElement;
  let seen = $state(false);
  let carried = $state<number | null>(null);
  let from: { x: number; at: number } | null = null;
  let dragged = false;
  let leaving = $state(false);
  const live = $derived(stage.running || stage.held);

  const ring = (n: number, r: number) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r] as const);
  const stars = [[22, 17, 4.5], [41, 38, 3], [58, 14, 3.5], [33, 50, 2], [71, 33, 2.2], [12, 36, 2], [50, 27, 1.4], [64, 52, 1.6]] as const;
  const spark = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

  onMount(() => {
    // nothing in it moves while nobody can see it
    const eye = new IntersectionObserver(([x]) => (seen = x!.isIntersecting));
    eye.observe(el);
    return () => eye.disconnect();
  });
  function down(ev: PointerEvent) {
    dragged = false;
    if (ev.button || stage.running || leaving) return;
    from = { x: ev.clientX, at: stage.x };
  }
  function move(ev: PointerEvent) {
    if (!from) return;
    const by = ev.clientX - from.x;
    if (!dragged && Math.abs(by) < 5) return;
    if (!dragged) el.setPointerCapture(ev.pointerId);
    dragged = true;
    // the sun has 68 of the 132 to go
    carried = Math.min(1, Math.max(0, from.at + by / ((el.clientWidth * 68) / 132)));
    stage.to(carried);
  }
  function up() {
    if (!from) return;
    from = null;
    if (carried === null) return;
    stage.release(carried);
    if (big && live) (leaving = true), setTimeout(() => ((leaving = false), (carried = null)), 220);
    else carried = null;
  }
  function press(ev: MouseEvent) {
    if (dragged) return void (dragged = false);
    stage.show(stage.id, ev);
  }
</script>

<button
  bind:this={el}
  class="sky"
  class:big
  class:live={live || carried !== null}
  class:carried={carried !== null}
  class:leaving
  class:idle={big && seen}
  type="button"
  data-switch
  data-themequake={big ? undefined : ""}
  style:--x={carried ?? (live ? stage.x : undefined)}
  aria-label="Switch between light and dark with {stage.e.name}"
  onclick={press}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
>
  <svg viewBox="0 0 132 64" aria-hidden="true">
    <defs>
      <linearGradient id="{id}d" x2="0" y2="1"><stop stop-color="#4fa8ff" /><stop offset="1" stop-color="#b5e0ff" /></linearGradient>
      <linearGradient id="{id}n" x2="0" y2="1"><stop stop-color="#0d0f2b" /><stop offset="1" stop-color="#343a7c" /></linearGradient>
      <radialGradient id="{id}s" cx=".36" cy=".3" r=".8"><stop stop-color="#fff0a3" /><stop offset=".45" stop-color="#ffd02e" /><stop offset="1" stop-color="#ff9f1a" /></radialGradient>
      <radialGradient id="{id}o" cx=".36" cy=".3" r=".8"><stop stop-color="#fffdf3" /><stop offset=".55" stop-color="#f0ead6" /><stop offset="1" stop-color="#bdb6a6" /></radialGradient>
      <mask id="{id}m" maskUnits="userSpaceOnUse" x="-32" y="-32" width="64" height="64">
        <rect x="-32" y="-32" width="64" height="64" fill="#fff" />
        <g class="bite"><circle r="1" />{#each ring(14, 0.92) as [x, y]}<circle cx={x} cy={y} r=".23" />{/each}</g>
      </mask>
    </defs>
    <rect width="132" height="64" fill="url(#{id}d)" />
    <rect class="dark" width="132" height="64" fill="url(#{id}n)" />
    <g class="stars">
      {#each stars as [x, y, r], i}<path d={spark(x, y, r)} style:--i={i} />{/each}
      <line class="shot" x1="0" y1="0" x2="16" y2="0" />
    </g>
    <g class="far"><circle cx="66" cy="63" r="12" /><circle cx="84" cy="55" r="14" /><circle cx="105" cy="58" r="15" /><circle cx="125" cy="49" r="15" /></g>
    <g class="body">
      <g class="lean">
        <circle class="glow" r="30" />
        <circle class="glow" r="40" />
        <g class="rays"><g class="turn">{#each ring(12, 1) as [x, y]}<line x1={x * 23.5} y1={y * 23.5} x2={x * 27.5} y2={y * 27.5} />{/each}</g></g>
        <g mask="url(#{id}m)">
          <circle r="19.5" fill="url(#{id}s)" />
          <g class="dark"><circle r="19.5" fill="url(#{id}o)" /><g fill="#b9b19f" opacity=".55"><circle cx="-9" cy="3" r="3.6" /><circle cx="-3" cy="12" r="2.3" /><circle cx="-11" cy="-6" r="1.7" /><circle cx="5" cy="14.5" r="1.5" /></g></g>
        </g>
      </g>
    </g>
    <g class="near"><circle cx="54" cy="71" r="12" /><circle cx="73" cy="67" r="13" /><circle cx="94" cy="69" r="14" /><circle cx="115" cy="63" r="15" /><circle cx="133" cy="60" r="14" /></g>
  </svg>
</button>

<style>
  @property --x {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }
  .sky {
    --x: 0;
    position: relative;
    z-index: 2147483100;
    flex: none;
    display: block;
    width: 99px;
    aspect-ratio: 132 / 64;
    border-radius: 999px;
    overflow: hidden;
    /* sideways is for the sun, up and down still scrolls */
    touch-action: pan-y;
    cursor: grab;
    user-select: none;
    transition: --x 0.7s var(--ease), scale 0.35s var(--spring);
  }
  :global(.dark) .sky {
    --x: 1;
  }
  .sky::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 2px 5px #0005, inset 0 -1px 2px #fff3;
  }
  .big {
    z-index: auto;
    width: 100%;
  }
  .big.carried {
    z-index: 2147483100;
  }
  .big.leaving {
    opacity: 0;
    transition: opacity 0.2s;
  }
  .big::after {
    box-shadow: inset 0 8px 22px #0000004d, inset 0 -3px 6px #ffffff40;
  }
  /* an effect has the page, and this goes exactly as far as it does */
  .live {
    transition: scale 0.35s var(--spring);
  }
  .sky:active {
    scale: 0.985;
  }
  .carried {
    cursor: grabbing;
  }
  svg {
    width: 100%;
    height: 100%;
  }
  .dark {
    opacity: var(--x);
  }
  .body {
    transform: translate(calc(32px + var(--x) * 68px), calc(32px - 26px * var(--x) * (1 - var(--x))));
  }
  .lean {
    transition: transform 0.5s var(--spring);
  }
  .glow {
    fill: #fff;
    opacity: 0.13;
  }
  .bite {
    transform: translate(calc(32px - var(--x) * 22px), calc(-32px + var(--x) * 23px)) scale(calc(4 + var(--x) * 12.5));
  }
  .rays {
    stroke: #ffd94a;
    stroke-width: 3;
    stroke-linecap: round;
    opacity: calc(1 - var(--x) * 1.7);
    transform: rotate(calc(var(--x) * 200deg)) scale(calc(1 - var(--x) * 0.45));
  }
  .near {
    fill: #fff;
    transform: translateY(calc(var(--x) * 50px));
  }
  .far {
    fill: #dcefff;
    transform: translateY(calc(var(--x) * 38px));
  }
  .stars {
    fill: #fff6cf;
    opacity: calc(var(--x) * 2 - 1);
    transform: translateY(calc((1 - var(--x)) * -40px));
  }
  .stars path {
    transform-box: fill-box;
    transform-origin: center;
  }
  .shot {
    stroke: #fff6cf;
    stroke-width: 0.9;
    stroke-linecap: round;
    opacity: 0;
  }
  .idle .turn {
    animation: turn 40s linear infinite;
  }
  .idle .near circle,
  .idle .far circle {
    animation: drift 6s ease-in-out infinite alternate;
  }
  .idle .far circle {
    animation-duration: 10s;
    animation-direction: alternate-reverse;
  }
  .idle .stars path {
    animation: wink 3.4s ease-in-out calc(var(--i) * -0.7s) infinite;
  }
  .idle .shot {
    animation: shot 7s linear infinite;
  }
  @keyframes turn {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes drift {
    from {
      transform: translateX(-2.5px);
    }
    to {
      transform: translateX(3.5px);
    }
  }
  @keyframes wink {
    50% {
      transform: scale(0.45) rotate(45deg);
    }
  }
  @keyframes shot {
    0%,
    80% {
      opacity: 0;
      transform: translate(6px, 4px) rotate(24deg);
    }
    83% {
      opacity: 1;
    }
    90%,
    100% {
      opacity: 0;
      transform: translate(74px, 34px) rotate(24deg);
    }
  }
  /* it leans the way it is about to go */
  @media (hover: hover) {
    .sky:not(.live):hover .lean {
      transform: translateX(5px) rotate(14deg) scale(1.05);
    }
    :global(.dark) .sky:not(.live):hover .lean {
      transform: translateX(-5px) rotate(-14deg) scale(1.05);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .sky,
    .lean,
    .sky :is(g, line, circle, path) {
      transition: none !important;
      animation: none !important;
    }
  }
</style>
