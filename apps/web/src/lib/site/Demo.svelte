<script lang="ts">
  // four real pages to try an effect on. ordinary html: this is what gets smashed, unzipped and eaten
  import Switch from "$lib/kit/Switch.svelte";
  import type { PageName } from "$lib/pages";
  let { page }: { page: PageName } = $props();
  const brand = { journal: "Field Notes", radio: "Late FM", kiosk: "Sit", transit: "Platform 4" };
  const links = { journal: ["Work", "Studio", "Letters"], radio: ["Shows", "Records", "Schedule"], kiosk: ["Chairs", "Stools", "Repairs"], transit: ["Departures", "Map", "Tickets"] };
  const songs = [["Last stop, Howrah", "4:12"], ["Rain on the 47", "3:38"], ["Everyone is asleep", "5:20"], ["Driver's song", "2:56"]];
  const trains = [["#f04438", "Coast line", "07:42", "On time"], ["#2e6bff", "Hill loop", "07:49", "4 min late"], ["#f5a300", "Airport", "07:55", "On time"], ["#9b51e0", "Old town", "08:03", "On time"]];
  const chairs = [["#f6432f", "#ffd9c9", "#7d1710", "Bento", "$240"], ["#ffc93c", "#a3410f", "#6d2a07", "Dot", "$180"], ["#6a4bff", "#d9d0ff", "#23107a", "Rail", "$310"]];
</script>

<div class="demo {page}">
  <nav>
    <b>{brand[page]}</b>
    <span class="links">{#each links[page] as l (l)}<span>{l}</span>{/each}</span>
    <Switch />
  </nav>
  {#if page === "journal"}
    <h1>Small rooms, long evenings.</h1>
    <p class="lead">A studio in Kolkata drawing type, posters and the odd chair.</p>
    <div class="art four">
      <svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice"><path fill="#ff5a2b" d="M0 0h280v300H0z" /><circle cx="140" cy="168" r="95" fill="#ffd9b8" /><path fill="#c22d10" d="M0 168h280v132H0z" /><circle cx="140" cy="168" r="36" fill="#ff5a2b" /></svg>
      <svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice"><path fill="#1f3fd6" d="M0 0h280v300H0z" />{#each [350, 300, 250, 200, 150, 100, 50] as r, i (r)}<circle cy="300" {r} fill={i % 2 ? "#1f3fd6" : "#9db4ff"} />{/each}</svg>
      <svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice"><path fill="#0f7a52" d="M0 0h280v300H0z" /><g stroke="#b9ecd0" stroke-width="21">{#each Array(14) as _, i (i)}<path d="M{i * 50 - 260} -20 {i * 50 + 10} 320" />{/each}</g></svg>
      <svg viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice"><path fill="#f3b51b" d="M0 0h280v300H0z" /><g fill="#e4482a">{#each Array(10) as _, i (i)}<path d="M140 150-0 -290 160 -290z" transform="rotate({i * 36} 140 150)" />{/each}</g><circle cx="140" cy="150" r="45" fill="#fff3d6" /></svg>
    </div>
  {:else if page === "radio"}
    <div class="deck">
      <svg class="disc" viewBox="0 0 500 500"><circle cx="250" cy="250" r="250" fill="#17181d" /><g fill="none" stroke="#2c2f39" stroke-width="1.6">{#each Array(18) as _, i (i)}<circle cx="250" cy="250" r={104 + i * 8} />{/each}</g><path d="M250 250 60 88A250 250 0 0 1 128 32zM250 250 440 412A250 250 0 0 1 372 468z" fill="#ffffff14" /><circle cx="250" cy="250" r="90" fill="#ff4b1f" /><circle cx="250" cy="214" r="25" fill="#ffd0b5" /><circle cx="250" cy="250" r="9" fill="#17181d" /></svg>
      <div>
        <h1>Night Bus</h1>
        <ul>{#each songs as [a, b], i (a)}<li class:first={!i}><span>{a}</span><span>{b}</span></li>{/each}</ul>
        <div class="play"><i><svg width="24" height="24" viewBox="0 0 20 20" fill="#fff"><path d="M6.6 4.4v11.2l10-5.6z" /></svg></i><span><u></u></span></div>
      </div>
    </div>
  {:else if page === "kiosk"}
    <h1>Sit down properly.</h1>
    <div class="art three">
      {#each chairs as [bg, seat, leg, name, price], i (name)}
        <figure>
          <svg viewBox="0 0 370 400" preserveAspectRatio="xMidYMid slice">
            <path fill={bg} d="M0 0h370v400H0z" />
            <g fill="none" stroke={leg} stroke-width="12" stroke-linecap="round"><path d="M120 232 98 342M250 232l22 110M148 232l-9 92M222 232l9 92" />{#if i === 1}<path d="M185 180v26" />{/if}</g>
            <g fill={seat}>
              {#if i === 0}<path d="M98 178V136a87 87 0 0 1 174 0v42a18 18 0 0 1-18 18H116a18 18 0 0 1-18-18z" />
              {:else if i === 1}<circle cx="185" cy="116" r="68" />
              {:else}{#each [103, 148, 193, 238] as x (x)}<rect {x} y="54" width="30" height="136" rx="15" />{/each}{/if}
              <rect x="84" y="202" width="202" height="42" rx="21" />
            </g>
          </svg>
          <figcaption><span>{name}</span><span>{price}</span></figcaption>
        </figure>
      {/each}
    </div>
  {:else}
    <div class="clock"><h1>07:42</h1><svg viewBox="0 0 236 206"><rect width="236" height="206" rx="24" fill="#12b76a" /><path d="M66 103h102M124 58l46 45-46 45" fill="none" stroke="#eafff2" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" /></svg></div>
    <ul class="board">{#each trains as [c, name, at, how] (name)}<li><i style:background={c}></i><b>{name}</b><span>{at}</span><span class:late={how?.includes("late")}>{how}</span></li>{/each}</ul>
  {/if}
</div>

<style>
  .demo {
    --u: calc((100vw - var(--side, 0px)) / 100);
    --m: clamp(22px, calc(4.6 * var(--u)), 76px);
    display: flex;
    flex-direction: column;
    min-height: 100svh;
    padding: 0 calc(var(--m) + var(--side, 0px)) 104px var(--m);
    transition: padding 0.5s var(--ease);
    background: var(--bg);
    color: var(--fg);
    font-weight: 500;
    letter-spacing: -0.025em;
  }
  .journal { --bg: #fff; --fg: #111; --low: #77756f; --rule: #e4e2dc; }
  .radio { --bg: #e8ebf1; --fg: #10131a; --low: #626a7a; --rule: #cfd4de; }
  .kiosk { --bg: #ffe3d6; --fg: #2a120b; --low: #8a6456; --rule: #f2c9b7; }
  .transit { --bg: #e2efe3; --fg: #0b1c12; --low: #55705e; --rule: #c3d6c7; }
  :global(.dark) .journal { --bg: #0e0e0f; --fg: #f4f3f0; --low: #96948d; --rule: #232324; }
  :global(.dark) .radio { --bg: #090b12; --fg: #eef1f8; --low: #8a92a5; --rule: #1c2130; }
  :global(.dark) .kiosk { --bg: #160c08; --fg: #ffe9df; --low: #ab8677; --rule: #2e1a12; }
  :global(.dark) .transit { --bg: #07100b; --fg: #e6f6ea; --low: #78957f; --rule: #17261c; }
  nav {
    display: flex;
    align-items: center;
    gap: 32px;
    padding: 26px 0;
    font-size: 17px;
  }
  nav b {
    font-size: 23px;
    font-weight: 680;
    letter-spacing: -0.04em;
    white-space: nowrap;
  }
  .links {
    display: flex;
    gap: 28px;
    margin-left: auto;
    color: var(--low);
  }
  h1 {
    font-weight: 660;
    letter-spacing: -0.062em;
    line-height: 0.92;
    margin-left: -0.04em;
  }
  .journal h1 {
    font-size: clamp(60px, min(calc(9.6 * var(--u)), 17svh), 168px);
    max-width: 7.2em;
    margin-top: 2.5svh;
  }
  .lead {
    font-size: clamp(18px, calc(1.7 * var(--u)), 25px);
    color: var(--low);
    margin: 24px 0 34px;
  }
  .art {
    flex: 1;
    display: grid;
    gap: clamp(12px, calc(1.6 * var(--u)), 24px);
    min-height: 220px;
  }
  .art svg {
    width: 100%;
    height: 100%;
    min-height: 0;
    border-radius: 20px;
  }
  .four {
    grid-template-columns: repeat(4, 1fr);
  }
  .four svg {
    height: 0;
    min-height: 100%;
  }
  .three {
    grid-template-columns: repeat(3, 1fr);
    margin-top: 34px;
  }
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    min-height: 260px;
  }
  figure svg {
    flex: 1;
    height: 0;
    border-radius: 26px;
  }
  figcaption {
    display: flex;
    justify-content: space-between;
    padding: 14px 3px 0;
    font-size: clamp(18px, calc(1.8 * var(--u)), 26px);
  }
  figcaption span + span {
    color: var(--low);
  }
  .kiosk h1 {
    font-size: clamp(66px, calc(10.9 * var(--u)), 196px);
    margin-top: 2svh;
  }
  .deck {
    flex: 1;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: calc(5.5 * var(--u));
  }
  .disc {
    width: min(calc(38 * var(--u)), 66svh);
    height: auto;
  }
  .radio h1 {
    font-size: clamp(72px, min(calc(11.5 * var(--u)), 21svh), 190px);
    line-height: 0.86;
    max-width: 3em;
  }
  .radio ul {
    margin: 34px 0 30px;
    font-size: clamp(18px, calc(1.7 * var(--u)), 25px);
  }
  .radio li {
    display: flex;
    justify-content: space-between;
    padding: 13px 0;
    border-bottom: 1.5px solid var(--rule);
    color: var(--low);
  }
  .radio .first {
    color: var(--fg);
  }
  .play {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .play i {
    display: grid;
    place-items: center;
    width: 62px;
    height: 62px;
    border-radius: 50%;
    background: #ff4b1f;
  }
  .play span {
    flex: 1;
    height: 8px;
    border-radius: 4px;
    background: var(--rule);
    overflow: hidden;
  }
  .play u {
    display: block;
    width: 36%;
    height: 100%;
    background: #ff4b1f;
  }
  .clock {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 30px;
  }
  .transit h1 {
    font-size: clamp(120px, min(calc(27 * var(--u)), 46svh), 480px);
    line-height: 0.8;
    letter-spacing: -0.075em;
  }
  .clock svg {
    width: calc(17 * var(--u));
  }
  .board {
    margin-top: 24px;
  }
  .board li {
    display: grid;
    grid-template-columns: auto 1.4fr 1fr auto;
    align-items: center;
    gap: 24px;
    padding: 17px 0;
    border-top: 1.5px solid var(--rule);
    font-size: clamp(20px, calc(2.3 * var(--u)), 34px);
    line-height: 1.15;
  }
  .board i {
    width: 1em;
    height: 1em;
    border-radius: 50%;
  }
  .board b {
    font-weight: 620;
  }
  .board span:last-child {
    color: var(--low);
  }
  .board .late {
    color: #f04438;
  }
  @media (max-width: 700px) {
    .demo {
      padding-bottom: 92px;
    }
    nav {
      padding: 18px 0;
      justify-content: space-between;
    }
    .links,
    .clock svg,
    .four svg:nth-child(n + 3),
    .three figure:nth-child(3) {
      display: none;
    }
    .four,
    .three {
      grid-template-columns: 1fr 1fr;
    }
    .deck {
      grid-template-columns: 1fr;
      gap: 26px;
      align-content: start;
    }
    .disc {
      width: min(calc(74 * var(--u)), 38svh);
      margin: 0 auto;
    }
    .board li {
      grid-template-columns: auto 1fr auto;
      gap: 14px;
    }
    .board span:last-child {
      display: none;
    }
    .radio h1 {
      max-width: none;
      font-size: calc(18.5 * var(--u));
    }
    .radio ul {
      margin: 14px 0 18px;
    }
    .radio li:nth-child(4) {
      display: none;
    }
    .transit h1 {
      font-size: calc(35 * var(--u));
    }
  }
</style>
