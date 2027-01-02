// what makes a drawn switch move: springs, a hand that can take hold of it, and one drawing a frame for as long as something moves
import { calm } from "../core/page.js";
import { shapes } from "./shapes.js";
import { draw, ready } from "./studio.js";

const clip = (v, a, b) => Math.min(b, Math.max(a, v));
const LINKS = 14, TOP = -0.42, PULL = 0.36;
// where the words lie on one that is at rest: which, its middle, how far it is stretched, its ink, how strong, and where something covers it from below.
// all but the flap are only known by day
const LENT = {
  flap: (tiny, x) => [[x > 0.5 ? 1 : 0, 0, 0, 1, 1, x > 0.5 ? "242 237 222" : "23 22 20", 1]],
  glass: (tiny, x) => x === 0 && [[0, -3.193, 0, 1.053, 1.053, "36 35 31", 1], [1, 0, 0, 1, 1, "36 35 31", 0.8], [2, 3.193, 0, 1, 1, "36 35 31", 0.8]],
  key: (tiny, x) => x === 0 && !tiny && [[0, 0, 0.038, 1.087, 1.087, "230 222 214", 1]],
  rocker: (tiny, x) => x === 0 && !tiny && [[0, 0, 0.497, 1.01, 1.067, "190 100 62", 1], [1, 0, -0.395, 1.045, 0.9, "210 206 198", 1]],
  wheel: (tiny, x) => x === 0 && (tiny ? [[0, 0, 0, 1.0465, 1.044, "80 78 74", 1]] : [[0, 0, 0, 1.0465, 1.172, "88 86 82", 1], [1, 0, -0.647, 1.023, 0.945, "134 131 125", 1, -0.75]]),
};
export const isMade = (look) => Object.hasOwn(shapes, look);
/** True for the ones with a third choice, for what the device does. */
export const isThree = (look) => !!shapes[look]?.stops;

const safe = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** The markup of one. Two-way ones are a button, three-way ones are radios. `small`: it is known to stand lower than 64 pixels. */
export function markup(look, id, say, small = false) {
  const s = small ? { ...shapes[look], ...shapes[look].small } : shapes[look];
  const size = `--w:${s.w};--h:${s.h ?? 1};--ax:${s.air[0]};--ay:${s.air[1]}`;
  if (!s.stops) return `<button type="button" class="tq-made ${look}"${small ? " data-small" : ""} style="${size}"><canvas aria-hidden="true"></canvas>${s.names ? `<span class="names ${s.names}" aria-hidden="true"><i>${safe(say.light)}</i><i>${safe(say.dark)}</i></span>` : ""}</button>`;
  return `<fieldset class="tq-made ${look}"${small ? " data-small" : ""} style="${size}">${look === "glass" ? '<i class="lens"></i>' : ""}<canvas aria-hidden="true"></canvas>${look === "dial" || s.grip ? '<i class="grip"></i>' : ""}${["light", "system", "dark"].map((v) => `<label data-v="${v}"><input type="radio" name="${id}" value="${v}"><span>${safe(say[v])}</span></label>`).join("")}</fieldset>`;
}

/** Brings the markup to life. `pick(dark | mode)` is called when somebody uses it, `fail` when this browser cannot draw it. */
export function make(box, look, say, pick, fail, tell) {
  const shape = shapes[look], pic = box.querySelector("canvas"), to = pic.getContext("2d");
  const s = { x: 0, y: 0, night: 0, press: 0, time: 0, lean: [0, 0], mid: [0, 0], unit: 1, room: 1, words: null, tiny: 0, pts: shape.way === "pull" ? new Float32Array(LINKS * 2) : null };
  let goal = null, dark = false, vx = 0, vy = 0, nv = 0, ring = 0, lean = [0, 0], held = 0, grab = null, frame = 0, last = 0, late = 0, on = false, drawn = false, told = -1, out = 0, ov = 0, tug = 0, pv = 0, skip = false, gone = false;
  const old = s.pts && new Float32Array(LINKS * 2);
  // what it measures, which is not the same below 64 pixels
  s.tiny = box.hasAttribute("data-small") ? 1 : 0;
  let geo = s.tiny ? { ...shape, ...shape.small } : shape, LINK = s.tiny ? 0.05 : 0.075;
  const rest = (i) => (i === LINKS - 1 ? 0.15 : LINK);
  const hang = () => {
    let y = TOP;
    for (let i = 0; i < LINKS; i++) (s.pts[i * 2] = old[i * 2] = 0), (y -= i ? rest(i) : 0), (s.pts[i * 2 + 1] = old[i * 2 + 1] = y);
  };
  if (s.pts) hang();

  // nobody lets go of a chain quite straight
  const kick = () => {
    if (s.pts) for (let i = 6; i < LINKS; i++) old[i * 2] -= 0.0011 * (i - 5);
  };
  const wake = () => {
    if (!on || frame || gone) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  function size() {
    const tiny = box.clientHeight / (geo.h ?? 1) < 64 ? 1 : 0;
    if (tiny !== s.tiny) {
      s.tiny = tiny;
      geo = tiny ? { ...shape, ...shape.small } : shape;
      box.toggleAttribute("data-small", !!tiny);
      for (const [k, v] of [["w", geo.w], ["h", geo.h ?? 1], ["ax", geo.air[0]], ["ay", geo.air[1]]]) box.style.setProperty(`--${k}`, v);
      LINK = tiny ? 0.05 : 0.075;
      if (s.pts) hang();
    }
    // a very big one is drawn a little smaller, so that it never costs more than a frame has
    const d = Math.min(2, devicePixelRatio || 1, Math.sqrt(1.6e6 / (pic.clientWidth * pic.clientHeight || 1))), w = Math.round(pic.clientWidth * d), h = Math.round(pic.clientHeight * d);
    if (!w || !h) return false;
    if (pic.width !== w || pic.height !== h) (pic.width = w), (pic.height = h), (drawn = false);
    const half = h / ((geo.h ?? 1) + geo.air[1] * 2) / 2;
    s.unit = half * (geo.zoom ?? 1);
    s.mid = [w / 2 + (geo.ox ?? 0) * half, h / 2 - (geo.rise ?? 0) * half];
    return true;
  }

  // the words are written by the browser in the font of the page, and the glass bends that picture of them
  let was = "";
  function write() {
    if (!shape.words) return;
    // side by side under the glass, round the wheel, or one behind the other on the flaps. sizes are in half switch heights
    const all = /flap|rocker|key/.test(shape.words) ? [say.light, say.dark] : [say.light, say.system, say.dark];
    const [W, H, big, fit] = { true: [shape.w * 2, 2, s.tiny ? 0.68 : 0.6, 2.5], wheel: s.tiny ? [2.68, 3.2, 0.78, 2.5] : [2.2, 1.8, 0.37, 1.9], rocker: [1.2, 1.84, 0.26, 0.96], key: [1.2, 1.2, 0.36, 0.94], flap: [shape.w * 2, 4, 1.22, 3.9] }[shape.words];
    const c = getComputedStyle(pic), w = Math.round(W * s.unit), h = Math.round(H * s.unit);
    const key = [c.color, c.fontFamily, c.fontWeight, w, h, ...all].join();
    if (key === was) return;
    was = key;
    s.words ??= document.createElement("canvas");
    (s.words.width = w), (s.words.height = h);
    const g = s.words.getContext("2d", { willReadFrequently: true });
    g.fillStyle = c.color;
    g.fillRect(0, 0, 1, 1);
    s.ink = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
    g.clearRect(0, 0, w, h);
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    let px = big * s.unit;
    const font = () => (g.font = `${c.fontWeight} ${px}px ${c.fontFamily}`);
    font();
    px *= Math.min(1, (fit * s.unit) / Math.max(...all.map((t) => g.measureText(t).width)));
    font();
    const cell = (w - 0.11 * s.unit * 2) / 3, row = h / all.length;
    all.forEach((t, i) => (shape.words === true ? g.fillText(t, w / 2 + (i - 1) * cell, h / 2 + px * 0.34) : g.fillText(t, w / 2, row * (i + 0.5) + px * 0.35)));
    s.fresh = true;
  }

  // the drop bends the page under it as well, where the browser can do that to a page (Chromium). elsewhere the glass is frosted, see [data-frost] in style.js
  const lens = box.querySelector(".lens");
  let ground = "";
  function grind() {
    if (!lens) return;
    const u = box.clientHeight / 2, w = Math.round(((shape.w - 0.11) / 3) * 2 * u), h = Math.round(0.89 * 2 * u), key = w + "x" + h;
    if (key === ground || !w) return;
    ground = key;
    // other browsers say they know the filter below, but do not bend anything with it, so they cannot be asked
    if (!("userAgentData" in navigator)) return (box.dataset.frost = ""), (lens.style.cssText = `width:${w}px;height:${h}px`);
    const c = document.createElement("canvas"), g = c.getContext("2d"), r = h / 2, most = u * 1.1;
    (c.width = w), (c.height = h);
    const m = g.createImageData(w, h);
    for (let j = 0, i = 0; j < h; j++)
      for (let k = 0; k < w; k++, i += 4) {
        const X = k + 0.5 - w / 2, Y = j + 0.5 - r, x = X - clip(X, r - w / 2, w / 2 - r), l = Math.hypot(x, Y) || 1;
        // flat in the middle, steep at the rim
        const steep = clip(1 - (r - l) / (0.62 * r), 0, 1) ** 2;
        m.data[i] = 127.5 + (255 * (-X * 0.12 + (x / l) * steep * u * 0.5)) / most;
        m.data[i + 1] = 127.5 + (255 * (-Y * 0.12 + (Y / l) * steep * u * 0.5)) / most;
        m.data[i + 3] = 255;
      }
    g.putImageData(m, 0, 0);
    const id = `${box.querySelector("input").name}-lens`;
    lens.innerHTML = `<svg width="0" height="0" aria-hidden="true"><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${most}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    lens.style.cssText = `width:${w}px;height:${h}px;backdrop-filter:url(#${id})`;
  }
  // whoever shows a picture of it meanwhile leaves the words off: only this browser knows what its letters look like
  let lent = "";
  function lend() {
    const words = LENT[look]?.(s.tiny, s.x);
    if (!words || goal === null || lent === `${pic.width}x${pic.height}` || getComputedStyle(pic).backgroundImage === "none") return;
    lent = `${pic.width}x${pic.height}`;
    write();
    to.clearRect(0, 0, pic.width, pic.height);
    const { width: W, height: H } = s.words, u = s.unit, flat = shape.words === true, n = flat ? 3 : /wheel/.test(shape.words) ? 3 : 2;
    const w = flat ? (W - 0.22 * u) / 3 : W, h = flat ? H : H / n;
    for (const [i, x, y, wide, high, ink, much, low = -9] of words) {
      const a = s.mid[0] + x * u - (w * wide) / 2, b = s.mid[1] - y * u - (h * high) / 2, end = Math.min(b + h * high, s.mid[1] - low * u);
      to.save();
      to.beginPath();
      to.rect(a, b, w * wide, end - b);
      to.clip();
      to.globalAlpha = much;
      to.drawImage(s.words, flat ? W / 2 + (i - 1.5) * w : 0, flat ? 0 : i * h, w, h, a, b, w * wide, h * high);
      to.globalAlpha = 1;
      to.globalCompositeOperation = "source-atop";
      to.fillStyle = `rgb(${ink})`;
      to.fillRect(a, b, w * wide, h * high);
      to.restore();
    }
    // the gap between the two halves of a leaf
    if (look === "flap") to.clearRect(0, s.mid[1] - 0.014 * u, pic.width, 0.028 * u);
  }
  const slide = () => {
    if (!ground) return;
    const u = box.clientHeight / 2, cell = ((shape.w - 0.11) / 3) * 2, go = Math.min(Math.abs(s.y), 6) * 0.045, big = s.press * 0.1;
    const x = (shape.w - cell + 2 * cell * s.x) * u;
    lens.style.transform = `translate(${x - (cell * u) / 2}px,${0.11 * u}px) scale(${1 + (go + big) / (cell / 2)},${1 + (big * 1.35 - go * 0.35) / 0.89})`;
  };

  // a chain of fixed links, let go under its own weight
  function chain(t) {
    const p = s.pts, n = LINKS;
    for (let i = 1; i < n; i++) {
      const X = p[i * 2], Y = p[i * 2 + 1], k = grab?.chain ? 0.9 : 0.995;
      p[i * 2] = X + (X - old[i * 2]) * k;
      p[i * 2 + 1] = Y + (Y - old[i * 2 + 1]) * k - 26 * t * t;
      old[i * 2] = X;
      old[i * 2 + 1] = Y;
    }
    for (let j = 0; j < 22; j++) {
      p[0] = 0;
      p[1] = TOP - out;
      if (grab?.chain) (p[n * 2 - 2] = grab.at[0]), (p[n * 2 - 1] = grab.at[1]);
      for (let i = 1; i < n; i++) {
        const a = i * 2 - 2, b = i * 2, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], l = Math.hypot(dx, dy) || 1e-5, f = (l - rest(i)) / l;
        const wa = i === 1 ? 0 : 0.5, wb = i === n - 1 && grab?.chain ? 0 : 1 - wa;
        p[a] += dx * f * wa, p[a + 1] += dy * f * wa, p[b] -= dx * f * wb, p[b + 1] -= dy * f * wb;
      }
    }
  }

  function step(t) {
    const [k, c] = shape.spring;
    const want = grab && shape.way !== "pull" ? grab.x : shape.stops || shape.way === "pull" ? goal : goal + (goal ? -1 : 1) * held * (shape.nudge ?? 0.1);
    vx += ((want - s.x) * (grab ? k * 2.4 : k) - vx * (grab ? c * 1.6 : c)) * t;
    s.x += vx * t;
    // the ends are hard. it knocks and comes back a little
    const give = shape.give ?? 0;
    if (s.x < -give) (s.x = -give), (vx *= -0.28);
    if (s.x > 1 + give) (s.x = 1 + give), (vx *= -0.28);
    if (shape.tail) {
      const [a, b] = shape.tail;
      vy += ((s.x - s.y) * a - (vy - vx * 0.25) * b) * t;
      s.y += vy * t;
      ring += (clip(Math.abs(vx - vy) * 0.2, 0, 1) - ring) * Math.min(1, t * 5);
      s.time += t;
      s.press = ring * Math.cos(s.time * 30) + held * 0.35;
    } else {
      // which word is next is settled while the leaves lie flat, as soon as a finger is on them. one that is called back halfway goes back the way it came
      if (shape.words === "flap") s.y = s.x < 0.02 && (goal > 0.5 || held) ? 1 : s.x > 0.98 && (goal < 0.5 || held) ? 0 : s.y;
      else if (shape.words) s.y = vx;
      const hold = held || tug > 0 ? 1 : 0;
      if (shape.push) (pv += ((hold - s.press) * shape.push[0] - pv * shape.push[1]) * t), (s.press += pv * t);
      else s.press += (hold - s.press) * Math.min(1, t * 22);
      tug -= t;
    }
    const nk = look === "lamp" ? 700 : 190;
    nv += ((dark ? 1 : 0) - s.night) * nk * t - nv * 2 * Math.sqrt(nk) * t;
    s.night = clip(s.night + nv * t, 0, 1);
    // some are the light themselves: it goes as far as they have closed
    if (shape.dusk) s.night = clip(s.x, 0, 1) ** shape.dusk;
    for (const i of [0, 1]) s.lean[i] += (lean[i] - s.lean[i]) * Math.min(1, t * 9);
    if (s.pts) {
      const pull = grab?.chain ? grab.pull : tug > 0 ? 1 : 0;
      // it is drawn back in by a soft spring, slower than the chain falls, so the chain never crumples
      ov += ((pull * PULL - out) * (pull ? 800 : 70) - ov * (pull ? 34 : 13)) * t;
      out += ov * t;
      chain(t);
    }
  }
  function quiet() {
    if (grab || tug > 0 || Math.abs(goal - s.x) > 0.0008 && !(held && !shape.stops) || Math.abs(vx) > 0.006) return false;
    if (Math.abs((dark ? 1 : 0) - s.night) > 0.002 || Math.abs(lean[0] - s.lean[0]) + Math.abs(lean[1] - s.lean[1]) > 0.006) return false;
    if (shape.tail ? Math.abs(s.x - s.y) > 0.001 || ring > 0.01 : Math.abs(held - s.press) > 0.01 || Math.abs(pv) > 0.02) return false;
    if (s.pts) for (let i = 0; i < LINKS * 2; i++) if (Math.abs(s.pts[i] - old[i]) > 0.00035) return false;
    return true;
  }
  function settle() {
    s.x = s.y = goal;
    if (shape.words) s.y = shape.words === "flap" ? goal : 0;
    s.night = dark ? 1 : 0;
    s.press = shape.tail ? 0 : held;
    vx = vy = nv = ring = ov = out = pv = 0;
  }
  // its place in the queue: the ones on screen are got ready before the ones further down
  const inView = () => {
    const b = pic.getBoundingClientRect();
    return b.bottom > 0 && b.top < innerHeight ? 3 : 4;
  };
  function tick(now) {
    frame = 0;
    const t = Math.min(0.034, Math.max(0.001, (now - last) / 1000));
    // a slow machine gets a coarser edge while things move, and the fine one as soon as they stop
    late = late * 0.8 + (now - last > 24 ? 0.2 : 0);
    if (late > 0.6) (s.room = Math.max(0.2, s.room * 0.6)), (late = 0);
    last = now;
    const can = ready(look, drawn ? 4 : inView());
    if (can === null) return (gone = true), fail();
    if (can === false || !size()) return size() && (grind(), slide(), lend()), void (frame = requestAnimationFrame(tick));
    write();
    grind();
    if (calm()) settle();
    else for (let i = 0; i < 6; i++) step(t / 6);
    const still = calm() || quiet();
    if (still && !held) settle();
    drawn = draw(look, to, s, still);
    // whoever shows a picture of it meanwhile can take it away now
    if (drawn) box.dataset.drawn = "";
    slide();
    if (Math.abs(told - s.night) > 0.004 || (still && told !== s.night)) tell?.((told = s.night));
    if (!still || !drawn) frame = requestAnimationFrame(tick);
  }

  // the hand
  const spot = (e) => {
    const b = pic.getBoundingClientRect(), u = (s.unit * b.height) / (pic.height || 1);
    return [(e.clientX - b.left - (s.mid[0] * b.width) / (pic.width || 1)) / u, -(e.clientY - b.top - (s.mid[1] * b.height) / (pic.height || 1)) / u];
  };
  const ways = { x: (a, b) => (b[0] - a[0]) / (shape.go ?? 2), y: (a, b) => (a[1] - b[1]) / (shape.go ?? 1.3), roll: (a, b) => (b[1] - a[1]) / shape.go, turn: (a, b) => { const d = Math.atan2(b[0], b[1]) - Math.atan2(a[0], a[1]); return Math.atan2(Math.sin(d), Math.cos(d)) / 1.92; } };
  const aim = (at) => [clip(at[0] / shape.w, -1, 1), clip(at[1], -1, 1)];
  let from = null;
  const down = (e) => {
    if (e.button || from) return;
    held = 1;
    skip = false;
    // somebody wants it now, whatever the page is doing
    ready(look, 0);
    // a soft one has to know where the finger is
    if (shape.touch) s.lean = lean = aim(spot(e));
    from = { at: spot(e), x: goal, sum: 0, id: e.pointerId, far: [e.clientX, e.clientY] };
    // the hand soon leaves something this small, so from here on it is followed everywhere
    follow(true);
    wake();
  };
  const move = (e) => {
    if (from && e.pointerId !== from.id) return;
    const at = spot(e);
    if (e.pointerType === "mouse") lean = aim(at);
    if (from && shape.way && !calm()) {
      if (!grab && Math.hypot(e.clientX - from.far[0], e.clientY - from.far[1]) > 4) {
        box.setPointerCapture(from.id);
        skip = true;
        grab = shape.way === "pull" ? { chain: true, at, pull: 0, done: false } : { x: from.x };
      }
      if (grab?.chain) {
        // it can be swung about, but only as far as it is long
        const d = [at[0], at[1] - TOP], l = Math.hypot(...d), full = LINK * (LINKS - 2) + 0.15, far = Math.min(l, full + PULL);
        grab.at = [(d[0] / l) * far, TOP + (d[1] / l) * far];
        grab.pull = clip((l - full * 0.97) / PULL, 0, 1);
        if (grab.pull > 0.8 && !grab.done) (grab.done = true), pick(!dark);
        if (grab.pull < 0.3) grab.done = false;
      } else if (grab) {
        from.sum += ways[shape.way](from.at, at);
        from.at = at;
        const raw = from.x + from.sum;
        grab.x = raw < 0 ? raw * 0.12 : raw > 1 ? 1 + (raw - 1) * 0.12 : raw;
      }
    }
    wake();
  };
  const up = (e) => {
    if (!from || e.pointerId !== from.id) return;
    const was = grab;
    follow(false);
    from = grab = null;
    held = 0;
    if (was?.chain) kick();
    if (was && !was.chain && e.type === "pointerup") {
      if (shape.stops) {
        const i = clip(Math.round(was.x * 2), 0, 2);
        if (i / 2 !== goal) pick(["light", "system", "dark"][i]);
      } else if (was.x > 0.5 !== goal > 0.5) pick(was.x > 0.5);
    }
    wake();
  };
  const hover = (e) => from || move(e);
  const follow = (yes) => {
    for (const [k, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]]) yes ? addEventListener(k, f) : removeEventListener(k, f);
  };
  const leave = () => ((lean = [0, 0]), wake());
  // the click that ends a drag is not a click
  const click = (e) => {
    if (!skip || !e.detail) return;
    skip = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const all = { pointerdown: down, pointermove: hover, pointerleave: leave };
  for (const [k, f] of Object.entries(all)) box.addEventListener(k, f);
  box.addEventListener("click", click, true);

  const fit = new ResizeObserver(() => ((drawn = false), wake()));
  fit.observe(pic);
  const eye = new IntersectionObserver(([v]) => {
    on = v.isIntersecting;
    on ? wake() : (cancelAnimationFrame(frame), (frame = 0));
  }, { rootMargin: "300px" });
  eye.observe(pic);
  document.fonts?.ready.then(wake);

  return {
    show(isDark, mode) {
      const g = shape.stops ? { light: 0, system: 0.5, dark: 1 }[mode] : isDark ? 1 : 0;
      const first = goal === null;
      (goal = g), (dark = isDark);
      if (first) settle();
      wake();
    },
    /** Pressed with a key or a quick click: the chain is tugged, the button goes down. */
    tug() {
      ready(look, 0);
      tug = s.pts ? 0.15 : shape.push ? 0.11 : 0;
      kick();
      wake();
    },
    drop() {
      gone = true;
      follow(false);
      cancelAnimationFrame(frame);
      fit.disconnect();
      eye.disconnect();
    },
  };
}
