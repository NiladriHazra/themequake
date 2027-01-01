// everything that gets the graphics card ready waits here, one job at a time. building a shader does not hold the page up, however heavy it is:
// the browser does that beside the page. asking the card anything before it has finished does, so nobody else may be at it meanwhile
const waiting = [];
let busy = false, timer = 0, moved = -1e9, held = () => false;
if (typeof window !== "undefined") {
  // someone can be on the way down before any of this has loaded
  if (scrollY > 0) moved = performance.now();
  addEventListener("scroll", () => (moved = performance.now()), { passive: true, capture: true });
}

/** While this says yes, only what somebody is waiting for goes on. */
export const hold = (f) => (held = f);
/**
 * Runs a job when it is its turn. rank: 0 somebody is waiting for it, 1 the first thing on the page, 2 what may be pressed next,
 * 3 what can be seen, 4 what comes later. Only 0 goes on while the page scrolls or an effect plays.
 */
export const turn = (job, rank = 2, tag = null) => new Promise((ok, no) => (waiting.push({ job, rank, tag, ok, no }), pump()));
/** Somebody is waiting for these now. */
export function rush(tag) {
  for (const w of waiting) if (w.tag === tag) w.rank = 0;
  pump();
}
function pump() {
  if (busy || !waiting.length) return;
  const first = waiting.reduce((a, b) => (b.rank < a.rank ? b : a));
  const left = 500 - (performance.now() - moved);
  clearTimeout(timer);
  if (first.rank > 0 && (left > 0 || held())) return void (timer = setTimeout(pump, Math.max(left, 100)));
  waiting.splice(waiting.indexOf(first), 1);
  busy = true;
  Promise.resolve().then(first.job).then(first.ok, first.no).finally(() => setTimeout(() => ((busy = false), pump()), 0));
}
