// how an effect runs. every effect is a pure picture of one moment (t from 0 to 1), so it can play, stop, turn round or be scrubbed
import { pace } from "./clay.js";
import { breathe, capture, unchanged, warmCapture, watcher } from "./capture.js";
import { held, hold as pause, reserve, rush } from "./queue.js";
import { away, begin, begun, blend, compiled, end, fit, gently, mesh, picture, sat, spread, ss, stage, through, unused } from "./gl.js";
import { ground, isDark, origin, pressed, root, site, still } from "./page.js";
import { small, surfaces, words } from "./words.js";
import { loadCore } from "./core.js";
import { fetchCast } from "./cast.js";

const view = () => {
  const w = root().clientWidth;
  const h = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6.4e6 / (w * h)));
  return { w, h, dpr, key: `${location.href}|${w}|${h}|${Math.round(scrollY)}` };
};

// how the story is told over time: [moment of the film, moment of the effect]. it runs through every point without a corner, so nothing stalls or jerks
export function beats(p) {
  const n = p.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => {
    let i = 0;
    while (i < n - 2 && x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], s = sat((x - p[i][0]) / h), r = 1 - s;
    return p[i][1] * (1 + 2 * s) * r * r + m[i] * h * s * r * r + p[i + 1][1] * s * s * (3 - 2 * s) - m[i + 1] * h * s * s * r;
  };
}

/**
 * How big the picture is worked out, next to the screen. A first look at this machine is taken before anything plays.
 * It steps down when several of the last frames came late, and back up after a few runs without trouble. A size that was too much is tried again more and more rarely.
 */
const STEPS = [1, 0.86, 0.74, 0.62, 0.5, 0.4];
const sizes = new Map();
// what the last effect ended up with. a computer that is busy is busy for the next one too
let usual = 0;
/** What is known about how heavy an effect is here. */
export const work = (id) => sizes.get(id) || (sizes.set(id, { step: usual, known: false, ms: 0, most: 0, calm: 0, wait: 3, trouble: 0, late: [], cut: false }), sizes.get(id));
function smaller(me, by = 1) {
  // light enough at this size, so something else is in the way and a smaller picture would not help. late all the time is another matter
  if (me.known && me.ms * STEPS[me.step] ** 2 < 4 && me.trouble < 10) return;
  me.step = Math.min(STEPS.length - 1, me.step + by);
  if (me.step > me.most) me.most = me.step;
  else me.wait = Math.min(48, me.wait * 2);
  me.cut = true;
}
/** Told how long the last frame took. Too many late ones and the picture is worked out smaller. */
export function watch(me, dt) {
  // one long stop is never the picture's weight: that shows as many frames a little late
  const slow = dt > 0.0215 && dt < 0.12 ? 1 : 0;
  me.trouble += slow;
  me.late.push(slow ? dt : 0);
  if (me.late.length > 8) me.late.shift();
  const bad = me.late.filter(Boolean);
  if (bad.length < 3) return;
  me.late = [];
  // at a third of the speed or less, one size down is not going to be enough
  smaller(me, bad.reduce((a, b) => a + b, 0) / bad.length > 0.045 ? 2 : 1);
}
/** One run is over: the time to grow back. */
export const rested = (me) => {
  // late frames spread over the whole run ask for a smaller picture next time
  if (!me.cut && me.trouble > 3) smaller(me);
  me.calm = me.cut || me.trouble > 2 ? 0 : me.calm + 1;
  if (me.calm && me.step > 0 && (me.step > me.most || me.calm >= me.wait)) {
    me.step--;
    me.calm = 0;
  }
  usual = me.step;
  me.trouble = 0;
  me.cut = false;
  me.late = [];
};

let shots = null;
// scenes set up before anybody asks, so a click has nothing to wait for
const ready = new Map();
let busy = null;
// somebody waits for the picture that is being taken. without that it gives the page a whole frame between any two pieces
let hasty = false;
const frame = () => Promise.race([new Promise((ok) => requestAnimationFrame(() => setTimeout(ok))), new Promise((ok) => setTimeout(ok, 120))]);
// the pictures in hand are of the page as it is now
const fresh = () => !busy && shots?.key === view().key && !stale() && unchanged(prints);
/** Takes both pictures of the page now, unless it still has them. */
export function shoot(force, rush = true) {
  const v = view();
  if (!force && shots?.key === v.key) return Promise.resolve(shots);
  if (rush) hasty = true;
  // a picture being taken of a page that has since changed is no use: wait for it, then look again
  if (busy) {
    const again = () => (shots?.key === view().key && !stale() ? shots : shoot(true, rush));
    return force ? busy.then(again, again) : busy;
  }
  return (busy = (async () => {
    const k = stage();
    // a picture taken ahead of time is dropped when the page starts to scroll, unless somebody is waiting for it by then
    const breath = async () => {
      await (hasty ? breathe() : frame());
      if (!hasty && !now && performance.now() - rolled < 200) throw new Error("scrolled away");
    };
    const pics = await capture(v.w, v.h, v.dpr, () => ((dirty = false), touched.clear()), breath, () => (hasty ? 1 : 6));
    seen = pics.seen;
    prints = pics.prints;
    await breath();
    const tex = [];
    for (const [i, p] of pics.entries()) tex.push(picture(k.gl, p, shots?.tex[i])), await breath();
    const look = small(pics, v.w, v.h);
    let list = null;
    for (const p of ready.values()) p.then((d) => d.free(), () => {});
    ready.clear();
    shots = { ...v, tex, words: () => (list ||= surfaces(words(v.w, v.h), look, v.w, v.h)), rgb: [ground(false).rgb, ground(true).rgb] };
    return shots;
  })().catch((e) => {
    dirty = true;
    throw e;
  }).finally(() => ((busy = null), (hasty = false))));
}

// something on the page is not what it was when the picture was taken
let dirty = false, seen = null, prints = [];
const touched = new Set();
// only what was in the picture or would be in it now counts. it is looked up when somebody asks, not at every change
function stale() {
  if (!dirty && touched.size) {
    for (const el of touched) {
      const b = el.getBoundingClientRect();
      if (b.bottom > 0 && b.top < innerHeight && (b.width || b.height)) {
        dirty = true;
        break;
      }
    }
    touched.clear();
  }
  return dirty;
}
function note(all) {
  if (dirty || now) return;
  for (const m of all) {
    const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    // it is left out from now on, or no longer
    const turned = m.attributeName === "data-themequake";
    if (!el || (!turned && el.closest("[data-themequake]")) || [...m.addedNodes, ...m.removedNodes].some((n) => n.dataset?.themequake !== undefined)) continue;
    if (!seen || seen.has(el) || touched.size > 300) return void ((dirty = true), touched.clear(), rest());
    touched.add(el);
  }
}
let next = null;
let timer = 0;
// a page that is being scrolled is left alone: no picture of it, nothing set up. that waits until a hand moves over it again
let hands = true, wanted = false;
// the one that is next is the one under the hand, and not just the one on the button
let meant = false, worn = null;
const idle = () => !now && hands && !document.hidden;
const later = (ms = 220) => {
  clearTimeout(timer);
  wanted = true;
  timer = setTimeout(() => held() ? now || later(300) : idle() && (window.requestIdleCallback || ((f) => f()))(() => {
    if (!idle() || !next) return;
    // what can be seen goes before a picture of the page for a button that nobody is near
    if (held() || (walking && !(meant && stage().hot.has(next.fx.id)))) return later(200);
    wanted = false;
    ahead(origin(null));
  }, { timeout: 900 }), ms);
};
const ahead = (from) => shoot(!fresh(), false).then((p) => prepare(next.fx, next.opts, p, from, !isDark())).then((d) => d.warm(() => !idle() || d.dead)).then((d) => idle() && !d.dead && d.steady()).catch(() => {});

// effects somebody may press soon, got ready one at a time in quiet moments: files, shaders, and a few moments drawn on a page the size of a stamp
let line = [], doing = null, walking = false, rolled = 0;
const quiet = () => !now && !busy && !held() && !document.hidden && performance.now() - rolled > 900;
/** Gets these effects ready in quiet moments, first to last. A new list takes the place of the old one. */
export function early(list) {
  listen();
  // under the hand, then what is in sight, then the one on the button
  line = [meant && next, ...list, next, worn].filter((e, i, all) => e && !stage().hot.has(e.fx.id) && all.findIndex((o) => o?.fx === e.fx) === i);
  if (!walking) (walking = true), walk().finally(() => ((walking = false), rest()));
}
// draws a few moments of an effect on a page the size of a stamp. that is when a graphics card gets its shaders ready for real
const files = (fx) => Promise.all([fx.rust && loadCore(), ...(fx.cast || []).map(fetchCast)]);
/** Gets one effect ready to play without delay, in the queue behind whatever somebody waits for. Stopped half way, it goes on from there the next time. True once it is done. */
export async function heat({ fx, opts }, stop = () => false, hurry = false) {
  const k = stage();
  if (k.hot.has(fx.id)) return true;
  await files(fx);
  // handing shaders over holds the page up for a moment, so not while it is moving
  if (stop()) return false;
  k.dot ||= [235, 20].map((v) => picture(k.gl, new ImageData(new Uint8ClampedArray([v, v, v, 255]), 1, 1)));
  const d = await scene(fx, opts, { tex: k.dot, rgb: [[0.92, 0.92, 0.92], [0.08, 0.08, 0.08]], w: 480, h: 300, dpr: 1, origin: [240, 150], toDark: !isDark(), words: [], loose: true, rank: hurry ? 0 : meant && next?.fx === fx ? 1 : 3 });
  await d.warm(stop, false, hurry);
  d.free();
  return k.hot.has(fx.id);
}

// pressed without any warning, an effect needs a moment. a ring where the press was says at once that it is coming.
// the browser moves it by itself, so it runs smoothly however busy the page is
function ring([x, y], need) {
  if (!need) return () => {};
  const el = document.createElement("div");
  el.dataset.themequake = "";
  el.setAttribute("aria-hidden", "true");
  // almost ready is ready enough: a ring that is gone again at once only looks like a flash
  const show = setTimeout(() => {
    // light between two dark lines, so it can be seen on any picture
    el.style.cssText = `position:fixed;left:${x - 36}px;top:${y - 36}px;width:72px;height:72px;box-sizing:border-box;border:3.5px solid #fff;border-radius:50%;box-shadow:0 0 0 1.5px rgb(0 0 0/.5),inset 0 0 0 1.5px rgb(0 0 0/.5),0 2px 14px rgb(0 0 0/.3);pointer-events:none;z-index:2147482999;will-change:transform,opacity`;
    document.body.append(el);
    // it opens at once and then breathes until the effect is there
    el.animate([{ transform: "scale(.35)", opacity: 0.6 }, { transform: "scale(1)", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.9,.3,1)" });
    el.animate([{ transform: "scale(1)" }, { transform: "scale(.84)" }], { delay: 260, duration: 420, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  }, 100);
  return () => (clearTimeout(show), el.remove());
}

// once the page has been at rest for a while its picture is taken as well, so a press has nothing left to wait for.
// a page that keeps changing by itself gets a few tries, and then it waits for a hand
let spare = 3, resting = 0;
function rest() {
  clearTimeout(resting);
  if (!spare || !next) return;
  resting = setTimeout(async () => {
    if (!quiet() || walking) return rest();
    if (fresh()) return;
    spare--;
    await shoot(true, false).catch(() => {});
  }, 1000);
}
const asked = new Set();
async function soon({ fx }) {
  if (asked.has(fx.id)) return;
  asked.add(fx.id);
  await files(fx);
  const k = stage();
  program(k, fx);
  await begun(k.gl, { tag: fx.id, only: k.own.get(fx.id) });
}
/** Right before something on the page begins to move: has this effect's shaders built beside it, so a press meanwhile finds most of the work done. */
export async function sow({ fx }) {
  await files(fx);
  const k = stage();
  if (k.hot.has(fx.id) || asked.has(fx.id)) return;
  asked.add(fx.id);
  program(k, fx);
  await spread(k.gl, k.own.get(fx.id));
}
// while there are tiles in sight left to do, nothing that is further away gets in between
reserve(() => walking);
async function walk() {
  while (line.length) {
    while (!quiet()) await new Promise((r) => setTimeout(r, 200));
    const was = line, e = (doing = line.shift());
    if (!e || stage().hot.has(e.fx.id)) continue;
    // the ones after it are built meanwhile, beside the page
    for (const o of line.slice(0, 3)) soon(o).catch(() => {});
    try {
      // something more urgent came first in line, even half way through this one
      const other = () => line !== was && line[0] && line[0].fx !== e.fx && !stage().hot.has(line[0].fx.id);
      await heat(e, () => !quiet() || other());
      // the shaders it has got so far stay ready, so it goes on from there. a new list has it in it, if it is still wanted
      if (!stage().hot.has(e.fx.id) && line === was) line.unshift(e);
      // the first one is there. a picture of the page is the other half of a quick start, and the same for all of them
      if (stage().hot.has(e.fx.id) && spare > 0 && quiet() && !fresh()) spare--, await shoot(true, false).catch(() => {});
    } catch (err) {
      // it says what is wrong when it is played
      stage().hot.add(e.fx.id);
    }
    await new Promise((r) => setTimeout(r, 60));
  }
}
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  addEventListener("scroll", () => {
    rolled = performance.now();
    spare = 3;
    rest();
    if (now) return now.cut();
    hands = wanted = false;
    clearTimeout(timer);
  }, { passive: true });
  // something on the page that is pushed or dragged moves as well, without the page scrolling
  const push = () => now || ((rolled = performance.now()), (spare = 3), rest());
  addEventListener("wheel", push, { passive: true });
  addEventListener("pointermove", (e) => e.buttons && push(), { passive: true });
  addEventListener("keydown", () => (spare = 3), { passive: true });
  addEventListener("resize", () => (now ? now.cut() : later(600)));
  // the page sliding away under a still pointer also counts as a move, but of no distance
  addEventListener("pointermove", (e) => {
    if (hands || !(e.movementX || e.movementY)) return;
    hands = true;
    if (wanted) later(120);
  }, { passive: true });
  addEventListener("input", (e) => e.target.closest?.("[data-themequake]") || (dirty = true), true);
  // looked at again only when a hand comes near the button, so a busy page costs nothing
  watcher.note = note;
  (watcher.eye = new MutationObserver(note)).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
  const near = (e) => {
    if (now || !next) return;
    const el = pressed(e.target);
    if (el && !fresh()) (hands = true), ahead(origin(el));
  };
  addEventListener("pointerover", near, { passive: true });
  addEventListener("focusin", near);
}

const program = (k, fx) => {
  if (!k.made.has(fx.id)) {
    const before = new Set(unused);
    k.made.set(fx.id, fx.make(k.gl, k));
    k.own ||= new Map();
    k.own.set(fx.id, [...unused].filter((p) => !before.has(p)));
  }
  return k.made.get(fx.id);
};

/** Sets one effect up on a pair of pictures and gives back a function that draws any moment of it. */
export async function scene(fx, opts, { tex, rgb, w, h, dpr, origin, toDark, words, loose = false, rank = 0 }) {
  const k = stage();
  const [open] = await Promise.all([fx.rust ? loadCore() : null, ...(fx.cast || []).map(fetchCast)]);
  const { gl } = k;
  const unit = sat(Math.min(h, w * 1.2) / 900, 0.12, 1.5);
  const tools = program(k, fx);
  await compiled(gl, { rank, tag: fx.id, only: k.own.get(fx.id) });
  const night = fx.mirror ? true : toDark;
  // a mirrored effect always tells the story of the dark, and light is that story run backwards
  const from = night ? 0 : 1;
  const base = { u_size: [w, h], u_o: origin, u_unit: unit, u_px: dpr, u_old: tex[from], u_new: tex[1 - from], u_ink: rgb[from], u_ground: rgb[1 - from], u_dark: night ? 1 : 0 };
  const reach = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - origin[0], y - origin[1])));
  const made = [];
  const ctx = { k, gl, tools, w, h, dpr, unit, ox: origin[0], oy: origin[1], reach, night, opts, get words() { return typeof words === "function" ? words() : words; }, core: open, full: k.full, mesh: (...a) => (made.push(mesh(gl, ...a)), made.at(-1)) };
  const before = new Set(unused);
  const film = fx.scene(ctx);
  const own = [...k.own.get(fx.id), ...[...unused].filter((p) => !before.has(p))];
  await compiled(gl, { rank, tag: fx.id, only: own });
  // an effect in two halves does its small pictures first, so the big one is opened once and never left half way
  const draw = typeof film === "function" ? film : film.draw;
  const mine = work(fx.id);
  const told = (fx.beats &&= Array.isArray(fx.beats) ? beats(fx.beats) : fx.beats) || ((t) => t * (fx.ends || 1));
  const paint = (t, sec, size, scale, shut) => {
    const way = (x) => told(fx.mirror && !toDark ? 1 - x : x);
    const moment = way(t);
    const now = { ...base, u_px: size * scale, scale, u_t: moment, u_sec: sec, ago: shut ? way(sat(t - shut)) : moment };
    fit(k, w, h, size, fx.solid, loose || size !== dpr, scale);
    film.before?.(moment, sec, now);
    begin(k);
    return draw(moment, sec, now) || {};
  };
  const onto = (rest, t) => {
    blend(gl, "over");
    k.page({ ...base, u_old: tex[toDark ? 0 : 1], u_new: tex[toDark ? 1 : 0], u_which: t > 0.5 ? 1 : 0, u_rest: rest });
    k.full.draw();
    gl.disable(gl.BLEND);
  };
  // shut is how much of the film goes by while the shutter is open. 0 is a sharp still
  const at = (t, sec = t * fx.seconds, shut = 0) => {
    const look = paint(t, sec, dpr, loose ? 1 : STEPS[mine.step], shut);
    // it always grows out of the real page and settles into the real one, to the pixel
    const gone = ss(0.955, 0.998, t), rest = Math.max(1 - ss(0, 0.02, t), gone);
    if (rest > 0) {
      if (look.bloom) look.bloom *= 1 - rest;
      if (look.split) look.split *= 1 - rest;
      if (look.shake) look.shake = look.shake.map((v) => v * (1 - rest));
    }
    end(k, look);
    // the page goes on last, straight onto the screen, so it is sharp however small the rest was worked out
    if (rest > 0) onto(rest, t);
  };
  /** Copies what was just drawn onto a 2d canvas. Call it straight after drawing. */
  at.onto = (c) => {
    const W = Math.round(w * dpr);
    const H = Math.round(h * dpr);
    if (c.canvas.width !== W || c.canvas.height !== H) (c.canvas.width = W), (c.canvas.height = H);
    c.drawImage(k.canvas, 0, k.canvas.height - H, W, H, 0, 0, W, H);
  };
  /** Runs a few moments very small, so the first real frame has nothing left to get ready. A little at a time, and it ends when `stop` says so. */
  at.warm = async (stop = () => false, timed = true, hurry = false) => {
    for (const t of [0.02, 0.2, 0.35, 0.55, 0.75]) {
      if (stop()) return at;
      if (at.hot || k.hot.has(fx.id)) break;
      // drawing pauses between shaders, so a press takes over the moment it comes
      await gently(gl, () => {
        end(k, paint(t, t * fx.seconds, 0.12, 1, 0.005));
        if (t < 0.1) onto(1, t);
      }, { rank: hurry ? 0 : rank, tag: fx.id, stop });
      // somebody is waiting: enough once every shader has drawn something
      if (hurry && !own.some((p) => unused.has(p))) break;
    }
    if (stop()) return at;
    at.hot = true;
    k.hot.add(fx.id);
    if (timed && !mine.known) await time(stop);
    return at;
  };
  // draws the busiest moment at full size and sees how long the graphics card takes. a card at rest is slow to wake, so only the best of many counts
  const time = async (stop) => {
    const busy = fx.busy ?? 0.5;
    const one = (step) => {
      const was = mine.step;
      mine.step = step;
      at(busy, busy * fx.seconds, 0.003);
      mine.step = was;
      return through(gl, true);
    };
    let ms = 1e9, began = 0;
    // the first two get the card going and do not count
    for (let i = -2; i < 12 && (i < 4 || performance.now() - began < 110); i++) {
      if (!i) began = performance.now();
      if (stop()) return;
      const took = await one(0);
      if (i >= 0) ms = Math.min(ms, took);
    }
    if (stop() || mine.known) return;
    // a smooth first play matters most, and a light effect grows back to full size within a few
    let step = 0;
    const cost = () => ms * STEPS[step] ** 2;
    while (cost() > (step < 2 ? 9 : 11) && step < 4) step++;
    Object.assign(mine, { ms, step, most: step, known: true });
    // the next size down is made ready as well: making it in the middle of a run would be the stutter it is there to prevent
    for (const s of [Math.min(STEPS.length - 1, step + 1), step]) {
      if (stop()) return;
      await one(s);
    }
  };
  // the size may have changed since this was made: its pictures are best made before the click
  at.steady = () => (at(0.001, 0), at);
  // never played here before and nobody saw it coming: what the graphics card has to prepare is better waited for than stumbled over half way
  at.first = (stop) => (k.hot.has(fx.id) ? at : at.warm(stop, false, true));
  at.free = () => ((at.dead = true), made.forEach((m) => m.free()));
  return at;
}

let now = null;
/** True while an effect has the page. */
export const playing = () => !!now;
pause(playing);

function cover(k, w, h) {
  if (k.canvas.isConnected && k.at === `${w}|${h}`) return;
  k.at = `${w}|${h}`;
  k.canvas.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:2147483000;pointer-events:none`;
  document.body.append(k.canvas);
}

function prepare(fx, opts, pics, origin, toDark) {
  // pressed while it was waiting for its turn
  if (now) rush(fx.id);
  const id = [fx.id, JSON.stringify(opts), pics.key, ...origin.map(Math.round), toDark].join("|");
  if (!ready.has(id)) {
    if (ready.size > 3) {
      const [old, p] = ready.entries().next().value;
      p.then((d) => d.free(), () => {});
      ready.delete(old);
    }
    ready.set(id, scene(fx, opts, { ...pics, origin, toDark, rank: now ? 0 : meant ? 1 : 3 }));
  }
  return ready.get(id);
}

// the page moved after the press but before anything was drawn: wait until it is still, then look again. someone who goes on scrolling is not kept waiting
async function settled(since, stop) {
  while (!stop() && performance.now() - rolled < 90) {
    if (performance.now() - since > 2000) return false;
    await new Promise((r) => setTimeout(r, 30));
  }
  return !stop();
}

async function run(fx, opts, { toDark, origin, flip }) {
  const since = performance.now();
  const me = { dir: 1, cut: () => me.key && me.key !== view().key && (me.over = true) };
  now = me;
  let unring = null;
  try {
    unring = ring(origin, !stage().hot.has(fx.id) || !fresh());
    const hot = heat({ fx, opts }, () => me.over, true);
    hot.catch(() => {});
    let pics, draw;
    do {
      if (!(await settled(since, () => me.over))) return flip();
      pics = fresh() ? shots : await shoot(true);
      draw = await prepare(fx, opts, pics, origin, toDark);
      await hot;
    } while (pics.key !== view().key);
    me.key = pics.key;
    const v = pics;
    const k = stage();
    const length = fx.seconds / (opts.speed || 1);
    await new Promise((done, fail) => {
      let last = null;
      let t = 0;
      let sec = 0;
      const tick = (time) => {
        try {
          // a slow frame stretches the moment instead of skipping it
          const real = last === null ? 0 : (time - last) / 1000;
          const dt = sat(real, 0, 0.034);
          last = time;
          if (sec > 0.1) pace(dt), watch(work(fx.id), real);
          sec += dt;
          const step = (dt * me.dir * site.speed) / length;
          t = sat(t + step);
          if (me.over || t >= 1 || (me.dir < 0 && t <= 0)) return done();
          // the shutter is open for half of a frame, as in a film camera
          draw(t, sec, step / 2);
          cover(k, v.w, v.h);
          unring();
          me.id = requestAnimationFrame(tick);
        } catch (e) {
          fail(e);
        }
      };
      tick(performance.now());
    });
    if (me.dir > 0 || me.over) still(flip);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  } finally {
    unring?.();
    now = null;
    rested(work(fx.id));
    away();
    later(300);
  }
}

/** Holds one moment of an effect over the page: for a test or a poster. Call the result with t, or with nothing to let go. */
export async function hold(effect, { toDark = !isDark(), from } = {}) {
  const pics = await shoot(stale());
  const draw = await scene(effect.fx, effect.opts, { ...pics, origin: origin(null, from), toDark });
  const k = stage();
  return (t, sec = t * effect.fx.seconds, shut = 0) => {
    if (t === undefined) return k.canvas.remove();
    draw(t, sec, shut);
    cover(k, pics.w, pics.h);
  };
}

/**
 * An effect in your hand: drag it, stop it half way, change its settings while the page hangs there, then let it finish or fall back.
 * Everything is told in how far the change has come: 0 is the page as it is, 1 is the other theme.
 */
export function hand(effect, { flip, onmove = () => {} } = {}) {
  let made = effect;
  let version = 0;
  let me = null;
  const settle = 1 / 0.11;

  function lift(from, el) {
    const toDark = !isDark();
    const mine = { t: 0, dir: 0, goal: null, sec: 0, toDark, at: origin(el, from), draw: null, built: -1, free: false };
    // the page moved under it: finish at once
    mine.cut = () => mine.draw && mine.pics.key !== view().key && drop(mine, mine.dir > 0);
    const since = performance.now();
    now = me = mine;
    mine.unring = ring(mine.at, !stage().hot.has(made.fx.id) || !fresh());
    const build = async () => {
      const hot = heat(made, () => mine.free, true);
      hot.catch(() => {});
      while (!mine.free && mine.built !== version) {
        if (!mine.draw && !(await settled(since, () => mine.free))) return drop(mine, mine.dir > 0);
        if (!mine.pics || (!mine.draw && mine.pics.key !== view().key)) mine.pics = await (fresh() ? shots : shoot(true));
        const v = version;
        const m = made;
        const draw = await prepare(m.fx, m.opts, mine.pics, mine.at, toDark);
        if (m.fx === made.fx) await hot;
        await draw.first(() => mine.free);
        if (!mine.draw && mine.pics.key !== view().key) continue;
        Object.assign(mine, { draw, made: m, built: v });
      }
    };
    let last = performance.now();
    const tick = (time) => {
      if (mine.free) return;
      try {
        const dt = sat((time - last) / 1000, 0, 0.034);
        last = time;
        if (mine.built !== version && !mine.busy) {
          mine.busy = true;
          build().catch(fail).finally(() => (mine.busy = false));
        }
        if (mine.draw) {
          mine.sec += dt;
          if (mine.goal !== null) {
            mine.t += (mine.goal - mine.t) * (1 - Math.exp(-dt * settle));
            if (Math.abs(mine.goal - mine.t) < 0.002) (mine.t = mine.goal), (mine.goal = null);
          } else if (mine.dir) mine.t = sat(mine.t + (dt * mine.dir * (mine.made.opts.speed || 1) * site.speed) / mine.made.fx.seconds);
          onmove(mine.t, toDark, true);
          if (mine.dir && mine.t === (mine.dir > 0 ? 1 : 0)) return drop(mine, mine.dir > 0);
          mine.draw(mine.t, mine.sec);
          cover(stage(), mine.pics.w, mine.pics.h);
          mine.unring();
        }
        requestAnimationFrame(tick);
      } catch (e) {
        fail(e);
      }
    };
    const fail = (e) => {
      console.warn("[themequake]", e);
      drop(mine, true);
    };
    requestAnimationFrame(tick);
    return mine;
  }
  function drop(mine, change) {
    if (mine.free) return;
    mine.free = true;
    mine.unring();
    if (change && isDark() !== mine.toDark) still(() => flip(mine.toDark));
    onmove(0, !isDark(), false);
    const end = () => {
      if (now === mine) now = me = null;
      if (!now) away();
      later(300);
      mine.done?.();
    };
    // the real page is painted before the picture of it goes
    document.hidden ? end() : requestAnimationFrame(() => requestAnimationFrame(end));
  }
  const held = (from, el) => (me && !me.free ? me : now ? null : lift(from, el));
  return {
    get held() {
      return !!me && !me.free;
    },
    get toDark() {
      return me && !me.free ? me.toDark : !isDark();
    },
    /** Under the finger. glide takes it there softly. */
    to(t, { from, el, glide } = {}) {
      const m = held(from, el);
      if (!m) return;
      m.dir = 0;
      if (glide) m.goal = sat(t);
      else (m.goal = null), (m.t = sat(t));
    },
    /** Runs on by itself: 1 to finish, -1 to go back. */
    run(dir = 1, { from, el } = {}) {
      const m = held(from, el);
      if (!m) return Promise.resolve();
      m.goal = null;
      m.dir = dir;
      return new Promise((r) => (m.done = r));
    },
    turn() {
      if (me && !me.free) me.dir = me.dir > 0 ? -1 : 1;
    },
    /** Other settings, or another effect, at the same moment. */
    use(next) {
      made = next;
      version++;
    },
    /** Starts from somewhere else. */
    move(from) {
      if (!me || me.free) return;
      me.at = origin(null, from);
      version++;
    },
    drop: () => me && drop(me, false),
    /** Jumps to the end, so that something else can start. */
    cut() {
      const m = me;
      if (!m || m.free) return Promise.resolve();
      const was = m.done;
      return new Promise((r) => {
        m.done = () => (was?.(), r());
        drop(m, m.dir >= 0);
      });
    },
  };
}

/** Makes an effect. What comes back is a function: call it with settings, or hand it over as it is. */
export function define(fx) {
  const defaults = { speed: 1 };
  for (const [key, c] of Object.entries(fx.controls)) defaults[key] = c.value;
  const make = (settings = {}) => {
    const opts = { ...defaults, ...settings };
    return {
      fx,
      opts,
      // hand: somebody is pointing at it. without that it is only the one on the button
      async warm(hand = false) {
        const mine = (next = { fx, opts });
        meant = hand;
        if (!hand) worn = mine;
        listen();
        // tiles that slide past under a still pointer are not meant
        const landed = async () => {
          while (!now && next === mine && performance.now() - rolled < 500) await new Promise((r) => setTimeout(r, 90));
          return next === mine;
        };
        if (!(await landed())) return;
        early([doing, ...line]);
        await Promise.all([files(fx), warmCapture()]);
        if (next !== mine) return;
        program(stage(), fx);
        later(60);
      },
      play: (click) => run(fx, opts, click),
      turn: () => !!now && ((now.dir *= -1), true),
    };
  };
  return Object.assign(make, { id: fx.id, title: fx.name, line: fx.line, seconds: fx.seconds, controls: fx.controls, moments: fx.moments || [], defaults });
}
