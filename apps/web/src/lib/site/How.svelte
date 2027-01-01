<script lang="ts">
  // three pictures of this very page: as it was, with a hammer through it, and in its other theme
  const steps = [
    { paint: "#ffc93c", pic: "before", name: "It reads your page", text: "Headings, photos and buttons, just as they are on screen. Nothing to mark up." },
    { paint: "#ff6a3d", pic: "during", name: "It takes the page apart", text: "Drawn over the top in WebGL, starting from where you clicked." },
    { paint: "#a58bff", pic: "after", name: "It gives the page back", text: "The other theme was underneath all along, and it is your real page again." },
  ];
</script>

<section class="how">
  <h2 class="serif">Other switches fade. This one breaks in</h2>
  <ol>
    {#each steps as s}
      <li style:--paint={s.paint}>
        <img src="/page/{s.pic}.webp" alt="" width="1180" height="960" loading="lazy" />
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
    padding: clamp(12px, 1.3vw, 22px) clamp(12px, 1.3vw, 22px) clamp(20px, 2.2vw, 36px);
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
  img {
    display: block;
    width: 100%;
    height: auto;
    margin-bottom: clamp(20px, 2.4vw, 36px);
    border-radius: 8px;
    box-shadow: 0 18px 40px -12px #0006;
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
    h3 {
      font-size: 34px;
    }
  }
</style>
