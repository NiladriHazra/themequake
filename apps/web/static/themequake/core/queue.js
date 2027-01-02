// everything that gets the graphics card ready waits here, one job at a time. building a shader does not hold the page up, however heavy it is:
// the browser does that beside the page. asking the card anything before it has finished does, so nobody else may be at it meanwhile
const waiting = [];
// people scroll in strokes, with the better part of a second between two of them. that is still scrolling
const REST = 900;
let busy = false, timer = 0, moved = -1e9;
const holds = new Set();
// a page that stood still cannot tell that it is being scrolled: the news comes with the next pictures. so time alone is not rest,
// some pictures have to have come on time as well. `calm` counts those, `seen` counts all of them, for machines that are never on time.
// once that is settled, one picture between two jobs is enough to hear of a new scroll, on time or not
let calm = 0, seen = 0, need = 5, last = 0, frame = 0;
if (typeof window !== "undefined") {
  // someone can be on the way down before any of this has loaded
  const move = () => ((moved = performance.now()), (calm = seen = 0), (need = 5));
  if (scrollY > 0) move();
  // the wheel and the finger are known before the page has moved
  for (const k of ["scroll", "wheel", "touchmove"]) addEventListener(k, move, { passive: true, capture: true });
}

/** While this says yes, only what somebody is waiting for goes on. Gives back a function that takes it away again. */
export const hold = (f) => (holds.add(f), () => (holds.delete(f), pump()));
/** True while something on the page is moving that nothing may disturb. */
export const held = () => [...holds].some((f) => f());
const rankOf = (w) => (typeof w.rank === "function" ? w.rank() : w.rank);
/** While this says yes, what comes later (4) waits even if nothing else is there to do: more of what can be seen is on its way. Gives back a function that takes it away again. */
export const reserve = (f) => (ahead.add(f), () => (ahead.delete(f), pump()));
const ahead = new Set();
const more = () => [...ahead].some((f) => f());
/**
 * Runs a job when it is its turn. rank: 0 somebody is waiting for it, 1 the first thing on the page, 2 what may be pressed next,
 * 3 what can be seen, 4 what comes later. Only 0 goes on while the page scrolls or an effect plays.
 * It may be a function, for something that can go out of sight while it waits.
 */
export const turn = (job, rank = 2, tag = null) => new Promise((ok, no) => (waiting.push({ job, rank, tag, ok, no }), pump()));
/** Somebody is waiting for these now. */
export function rush(tag) {
  for (const w of waiting) if (w.tag === tag) w.rank = 0;
  pump();
}
function look(now) {
  frame = 0;
  if ((last || need === 1) && ++seen) calm = now - last < 50 ? calm + 1 : 0;
  last = now;
  pump();
}
function pump() {
  if (busy || !waiting.length) return;
  const first = waiting.reduce((a, b) => (rankOf(b) < rankOf(a) ? b : a)), rank = rankOf(first);
  const left = REST - (performance.now() - moved);
  clearTimeout(timer);
  if (rank > 0 && (left > 0 || held() || (rank > 3 && more()))) return void ((last = 0), (timer = setTimeout(pump, Math.max(left, 100))));
  if (rank > 0 && calm < need && seen < (need > 1 ? 12 : 1)) return void (frame ||= requestAnimationFrame(look));
  waiting.splice(waiting.indexOf(first), 1);
  busy = true;
  // what comes next waits for one more, in case somebody began to scroll during this one
  (calm = seen = last = 0), (need = 1);
  const began = performance.now();
  Promise.resolve().then(first.job).then(first.ok, first.no).finally(() => {
    // one that took no longer than a picture held nothing up
    if (performance.now() - began < 20 && need === 1) need = 0;
    setTimeout(() => ((busy = false), pump()), 0);
  });
}
