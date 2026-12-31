// how an effect runs. every effect is a pure picture of one moment (t from 0 to 1), so it can play, stop, turn round or be scrubbed
import { capture, warmCapture } from "./capture.js";
import { begin, end, fit, mesh, picture, sat, stage } from "./gl.js";
import { ground, isDark, origin, pressed, root, site, still } from "./page.js";
import { surfaces, words } from "./words.js";
import { loadCore } from "./core.js";

const view = () => {
  const w = root().clientWidth;
  const h = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6.4e6 / (w * h)));
  return { w, h, dpr, key: `${location.href}|${w}|${h}|${Math.round(scrollY)}` };
};

let shots = null;
// scenes set up before anybody asks, so a click has nothing to wait for
const ready = new Map();
let busy = null;
/** Takes both pictures of the page now, unless it still has them. */
export function shoot(force) {
  const v = view();
  if (!force && shots?.key === v.key) return Promise.resolve(shots);
  // a picture being taken of a page that has since changed is no use: wait for it, then look again
  if (busy) return force && stale ? busy.then(() => shoot(true)) : busy;
  return (busy = (async () => {
    const k = stage();
    stale = false;
    const pics = await capture(v.w, v.h, v.dpr);
    for (const p of ready.values()) p.then((d) => d.free(), () => {});
    ready.clear();
    shots = { ...v, tex: pics.map((p, i) => picture(k.gl, p, shots?.tex[i])), words: surfaces(words(v.w, v.h), pics, v.w, v.h), rgb: [ground(false).rgb, ground(true).rgb] };
    return shots;
  })().finally(() => (busy = null)));
}

// something on the page is not what it was when the picture was taken
let stale = false;
let next = null;
let timer = 0;
const later = (ms = 220) => {
  clearTimeout(timer);
  timer = setTimeout(() => !now && !document.hidden && (window.requestIdleCallback || ((f) => f()))(() => !now && shoot().then((p) => next && prepare(next.fx, next.opts, p, origin(null), !isDark())).catch(() => {}), { timeout: 900 }), ms);
};
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const moved = () => (now ? now.cut() : later());
  addEventListener("scroll", moved, { passive: true });
  addEventListener("resize", moved);
  addEventListener("input", () => (stale = true), true);
  // looked at again only when a hand comes near the button, so a busy page costs nothing
  new MutationObserver((all) => {
    if (!now && all.some((m) => !(m.target.closest?.("[data-afterdark]") || [...m.addedNodes, ...m.removedNodes].some((n) => n.dataset?.afterdark !== undefined)))) stale = true;
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
  addEventListener("pointerover", (e) => {
    if (now || !stale || !next || !pressed(e.target)) return;
    shoot(true).then((p) => prepare(next.fx, next.opts, p, origin(pressed(e.target)), !isDark())).catch(() => {});
  }, { passive: true });
}

const program = (k, fx) => {
  if (!k.made.has(fx.id)) k.made.set(fx.id, fx.make(k.gl, k));
  return k.made.get(fx.id);
};

/** Sets one effect up on a pair of pictures and gives back a function that draws any moment of it. */
export async function scene(fx, opts, { tex, rgb, w, h, dpr, origin, toDark, words, loose = false }) {
  const k = stage();
  const open = fx.rust ? await loadCore() : null;
  const { gl } = k;
  const unit = sat(Math.min(h, w * 1.2) / 900, 0.12, 1.5);
  const tools = program(k, fx);
  const night = fx.mirror ? true : toDark;
  // a mirrored effect always tells the story of the dark, and light is that story run backwards
  const from = night ? 0 : 1;
  const base = { u_size: [w, h], u_o: origin, u_unit: unit, u_px: dpr, u_old: tex[from], u_new: tex[1 - from], u_ink: rgb[from], u_ground: rgb[1 - from], u_dark: night ? 1 : 0 };
  const reach = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - origin[0], y - origin[1])));
  const made = [];
  const ctx = { k, gl, tools, w, h, dpr, unit, ox: origin[0], oy: origin[1], reach, night, opts, words, core: open, full: k.full, mesh: (...a) => (made.push(mesh(gl, ...a)), made.at(-1)) };
  const draw = fx.scene(ctx);
  const at = (t, sec = t * fx.seconds) => {
    const moment = (fx.mirror && !toDark ? 1 - t : t) * (fx.ends || 1);
    fit(k, w, h, dpr, fx.solid, loose);
    begin(k);
    end(k, draw(moment, sec, { ...base, u_t: moment, u_sec: sec }) || {});
  };
  /** Copies what was just drawn onto a 2d canvas. Call it straight after drawing. */
  at.onto = (c) => {
    const W = Math.round(w * dpr);
    const H = Math.round(h * dpr);
    if (c.canvas.width !== W || c.canvas.height !== H) (c.canvas.width = W), (c.canvas.height = H);
    c.drawImage(k.canvas, 0, k.canvas.height - H, W, H, 0, 0, W, H);
  };
  at.free = () => made.forEach((m) => m.free());
  return at;
}

let now = null;
/** True while an effect has the page. */
export const playing = () => !!now;

function cover(k, w, h) {
  k.canvas.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:2147483000;pointer-events:none`;
  if (!k.canvas.isConnected) document.body.append(k.canvas);
}

function prepare(fx, opts, pics, origin, toDark) {
  const id = [fx.id, JSON.stringify(opts), pics.key, ...origin.map(Math.round), toDark].join("|");
  if (!ready.has(id)) {
    if (ready.size > 3) {
      const [old, p] = ready.entries().next().value;
      p.then((d) => d.free(), () => {});
      ready.delete(old);
    }
    ready.set(id, scene(fx, opts, { ...pics, origin, toDark }));
  }
  return ready.get(id);
}

async function run(fx, opts, { toDark, origin, flip }) {
  const me = { dir: 1, cut: () => (me.over = true) };
  now = me;
  try {
    const v = view();
    const pics = shots?.key === v.key && !stale ? shots : await shoot(true);
    if (me.over) return flip();
    const draw = await prepare(fx, opts, pics, origin, toDark);
    const k = stage();
    const length = fx.seconds / (opts.speed || 1);
    await new Promise((done, fail) => {
      let last = null;
      let t = 0;
      let sec = 0;
      const tick = (time) => {
        try {
          // a slow frame stretches the moment instead of skipping it
          const dt = last === null ? 0 : sat((time - last) / 1000, 0, 0.034);
          last = time;
          sec += dt;
          t = sat(t + (dt * me.dir * site.speed) / length);
          if (me.over || t >= 1 || (me.dir < 0 && t <= 0)) return done();
          draw(t, sec);
          cover(k, v.w, v.h);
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
    now = null;
    stage().canvas.remove();
    later(300);
  }
}

/** Holds one moment of an effect over the page: for a studio, a test or a poster. Call the result with t, or with nothing to let go. */
export async function hold(effect, { toDark = !isDark(), from } = {}) {
  const pics = await shoot();
  const draw = await scene(effect.fx, effect.opts, { ...pics, origin: origin(null, from), toDark });
  const k = stage();
  return (t, sec = t * effect.fx.seconds) => {
    if (t === undefined) return k.canvas.remove();
    draw(t, sec);
    cover(k, pics.w, pics.h);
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
      async warm() {
        next = { fx, opts };
        program(stage(), fx);
        listen();
        await Promise.all([fx.rust && loadCore(), warmCapture()]);
        later(60);
      },
      play: (click) => run(fx, opts, click),
      turn: () => !!now && ((now.dir *= -1), true),
    };
  };
  return Object.assign(make, { id: fx.id, title: fx.name, line: fx.line, seconds: fx.seconds, controls: fx.controls, defaults });
}
