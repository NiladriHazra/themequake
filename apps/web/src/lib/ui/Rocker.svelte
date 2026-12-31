<!-- the light switch on the wall. it is the theme button of the whole page -->
<button class="plate" data-switch aria-label="Switch between light and dark">
  <i class="screw a"></i>
  <span class="well">
    <span class="rocker">
      <span class="half up"><i class="lamp"></i></span>
      <span class="half down"><i class="ring"></i></span>
    </span>
  </span>
  <i class="screw b"></i>
</button>

<style>
  .plate {
    --u: calc(var(--size, 340px) / 340);
    position: relative;
    width: calc(340 * var(--u));
    height: calc(500 * var(--u));
    border-radius: calc(46 * var(--u));
    flex: none;
    display: grid;
    place-items: center;
    background: linear-gradient(168deg, #ffffff, #f7f7f5 46%, #e9e9e5);
    box-shadow:
      inset 0 calc(2 * var(--u)) calc(1 * var(--u)) #fff,
      inset 0 calc(-3 * var(--u)) calc(4 * var(--u)) #0000001a,
      0 calc(2 * var(--u)) calc(3 * var(--u)) #00000024,
      0 calc(26 * var(--u)) calc(38 * var(--u)) calc(-10 * var(--u)) #00000038,
      0 calc(70 * var(--u)) calc(90 * var(--u)) calc(-30 * var(--u)) #00000030;
    transition: scale 0.25s var(--ease);
  }
  .plate:active {
    scale: 0.985;
  }
  :global(.dark) .plate {
    background: linear-gradient(168deg, #2c2c30, #202024 46%, #161619);
    box-shadow:
      inset 0 calc(1.5 * var(--u)) calc(1 * var(--u)) #ffffff30,
      inset 0 calc(-3 * var(--u)) calc(4 * var(--u)) #00000070,
      0 calc(26 * var(--u)) calc(38 * var(--u)) calc(-10 * var(--u)) #000000b0;
  }
  .screw {
    position: absolute;
    left: 50%;
    width: calc(19 * var(--u));
    height: calc(19 * var(--u));
    margin-left: calc(-9.5 * var(--u));
    border-radius: 50%;
    background: linear-gradient(150deg, #fdfdfb, #c9c9c3);
    box-shadow: inset 0 0 0 calc(1 * var(--u)) #00000018, 0 1px 1px #fff;
  }
  .screw::after {
    content: "";
    position: absolute;
    left: 14%;
    right: 14%;
    top: 43%;
    height: 14%;
    background: #6f6f69;
  }
  .screw.a {
    top: calc(38 * var(--u));
    rotate: 24deg;
  }
  .screw.b {
    bottom: calc(38 * var(--u));
    rotate: -58deg;
  }
  :global(.dark) .screw {
    background: linear-gradient(150deg, #4b4b50, #1c1c1f);
    box-shadow: inset 0 0 0 calc(1 * var(--u)) #ffffff14;
  }
  :global(.dark) .screw::after {
    background: #08080a;
  }
  .well {
    width: calc(158 * var(--u));
    height: calc(300 * var(--u));
    padding: calc(7 * var(--u));
    border-radius: calc(30 * var(--u));
    background: #b9b9b3;
    box-shadow: inset 0 calc(3 * var(--u)) calc(6 * var(--u)) #00000059, 0 1px 0 #fff;
  }
  :global(.dark) .well {
    background: #050506;
    box-shadow: inset 0 calc(3 * var(--u)) calc(6 * var(--u)) #000, 0 1px 0 #ffffff1c;
  }
  .rocker {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: calc(24 * var(--u));
    overflow: hidden;
  }
  .half {
    flex: 1;
    display: grid;
    place-items: center;
  }
  /* on: the top half is pushed in, the bottom half stands proud and catches the light */
  .up {
    background: linear-gradient(#cfcfc9, #e6e6e1 70%, #f0f0ec);
  }
  .down {
    background: linear-gradient(#ffffff, #f6f6f3 60%, #dcdcd6 96%, #c4c4bd);
    box-shadow: inset 0 calc(2 * var(--u)) 0 #fff;
  }
  :global(.dark) .up {
    background: linear-gradient(#57575d, #3e3e43 8%, #323237 60%, #29292d);
  }
  :global(.dark) .down {
    background: linear-gradient(#1c1c1f, #151518 40%, #0d0d0f);
    box-shadow: inset 0 calc(2 * var(--u)) 0 #00000080;
  }
  .lamp {
    width: calc(34 * var(--u));
    height: calc(8 * var(--u));
    border-radius: calc(4 * var(--u));
    background: var(--lit);
    box-shadow: 0 0 calc(18 * var(--u)) #ff6a2caa, inset 0 1px 1px #ffd9c2;
  }
  :global(.dark) .lamp {
    background: #131315;
    box-shadow: inset 0 1px 2px #000;
  }
  .ring {
    width: calc(26 * var(--u));
    height: calc(26 * var(--u));
    border-radius: 50%;
    border: calc(4 * var(--u)) solid #b5b5ae;
  }
  :global(.dark) .ring {
    border-color: var(--lit);
  }
</style>
