<script lang="ts">
  // three pictures of the same small page: as it was, in pieces, and in its other theme
  const steps = [
    { paint: "#ffc93c", name: "It reads your page", text: "Headings, photos and buttons, just as they are on screen. Nothing to mark up." },
    { paint: "#ff6a3d", name: "It takes the page apart", text: "Drawn over the top in WebGL, starting from where you clicked." },
    { paint: "#a58bff", name: "It gives the page back", text: "The other theme was underneath all along, and it is your real page again." },
  ];
  // how the sheet breaks: each piece, and where it goes to
  const bits = [
    { cut: "0 0, 46% 0, 34% 38%, 0 27%", to: "-9%, -12%", a: -9 },
    { cut: "46% 0, 100% 0, 100% 22%, 62% 41%, 34% 38%", to: "7%, -14%", a: 7 },
    { cut: "0 27%, 34% 38%, 29% 74%, 0 66%", to: "-16%, 2%", a: -14 },
    { cut: "34% 38%, 62% 41%, 57% 70%, 29% 74%", to: "1%, 5%", a: 5 },
    { cut: "62% 41%, 100% 22%, 100% 78%, 57% 70%", to: "15%, 1%", a: 12 },
    { cut: "0 66%, 29% 74%, 38% 100%, 0 100%", to: "-10%, 14%", a: 10 },
    { cut: "29% 74%, 57% 70%, 100% 78%, 100% 100%, 38% 100%", to: "6%, 15%", a: -6 },
  ];
</script>

{#snippet sheet(dark: boolean)}
  <span class="sheet" class:dark-sheet={dark}>
    <span class="bar"><em></em><em></em><em class="lamp"></em></span>
    <span class="t serif">Good {dark ? "evening" : "morning"}</span>
    <span class="l"></span><span class="l short"></span>
    <span class="pics"><em></em><em></em></span>
  </span>
{/snippet}

<section class="how">
  <h2 class="serif">Other switches fade. This one breaks in</h2>
  <ol>
    {#each steps as s, i}
      <li style:--paint={s.paint}>
        <div class="art" aria-hidden="true">
          {#if i === 1}
            {@render sheet(true)}
            {#each bits as b}<span class="bit" style:clip-path="polygon({b.cut})" style:--to={b.to} style:--a="{b.a}deg">{@render sheet(false)}</span>{/each}
          {:else}{@render sheet(i === 2)}{/if}
        </div>
        <h3 class="serif">{s.name}</h3>
        <p>{s.text}</p>
      </li>
    {/each}
  </ol>
</section>

<style>
  h2 {
    font-size: clamp(46px, 8vw, 136px);
    line-height: 0.9;
    letter-spacing: -0.05em;
    max-width: 8.4em;
    margin: 0 auto;
    text-align: center;
    text-wrap: balance;
  }
  ol {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: clamp(56px, 11svh, 120px) auto 0;
    padding: 0 1vw 30px;
    list-style: none;
  }
  li {
    padding: clamp(18px, 2vw, 32px);
    border-radius: 16px;
    background: var(--paint);
    color: #16160f;
    transition: transform 0.55s var(--spring);
  }
  li:nth-child(1) {
    transform: rotate(-3.5deg) translate(1.2vw, 10px);
  }
  li:nth-child(2) {
    z-index: 1;
    transform: rotate(1.6deg) translateY(-22px);
  }
  li:nth-child(3) {
    z-index: 2;
    transform: rotate(4.2deg) translate(-1.2vw, 16px);
  }
  li:hover {
    z-index: 3;
    transform: translateY(-26px);
  }
  .art {
    position: relative;
    aspect-ratio: 1 / 0.86;
    margin-bottom: clamp(24px, 3vw, 44px);
  }
  .sheet {
    position: absolute;
    inset: 9% 11%;
    display: flex;
    flex-direction: column;
    gap: 5%;
    padding: 5% 6%;
    border-radius: 8px;
    background: #f9f8f2;
    color: #333330;
    --bone: #dedbd0;
  }
  .dark-sheet {
    background: #191916;
    color: #f1efe5;
    --bone: #3a3a33;
  }
  em {
    display: block;
    border-radius: 3px;
    background: var(--bone);
  }
  .bar {
    display: flex;
    gap: 4%;
  }
  .bar em {
    width: 16%;
    height: 9px;
  }
  .bar .lamp {
    margin-left: auto;
    background: #d8f57f;
  }
  .t {
    font-size: clamp(22px, 2.9vw, 50px);
    line-height: 1;
    white-space: nowrap;
  }
  .l {
    height: 6px;
    border-radius: 3px;
    background: var(--bone);
  }
  .short {
    width: 62%;
  }
  .pics {
    flex: 1;
    display: flex;
    gap: 4%;
  }
  .pics em {
    flex: 1;
    background: linear-gradient(140deg, #ff9ecb, #ff6a3d);
  }
  .pics em + em {
    background: linear-gradient(140deg, #6fd3ff, #a58bff);
  }
  .bit {
    position: absolute;
    inset: 9% 11%;
    transform: translate(var(--to)) rotate(var(--a));
    transition: transform 0.6s var(--spring);
  }
  .bit .sheet {
    inset: 0;
  }
  li:hover .bit {
    transform: none;
  }
  h3 {
    font-size: clamp(28px, 2.9vw, 50px);
    line-height: 1;
  }
  p {
    margin-top: 14px;
    max-width: 30em;
    text-wrap: pretty;
  }
  @media (max-width: 760px) {
    ol {
      grid-template-columns: minmax(0, 1fr);
      padding: 0 6px;
    }
    li {
      padding: 22px;
    }
    li:nth-child(1) {
      transform: rotate(-2deg);
    }
    li:nth-child(2) {
      transform: rotate(1.6deg) translateY(-10px);
    }
    li:nth-child(3) {
      transform: rotate(-1.2deg) translateY(-20px);
    }
    .t {
      font-size: 34px;
    }
    h3 {
      font-size: 34px;
    }
  }
</style>
