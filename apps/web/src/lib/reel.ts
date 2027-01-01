// who may play. one film at a time takes a turn among those on screen, and the one you point at goes first.
// so however many tiles there are, the page never has more than one or two films to draw
type Film = { play: () => void; stop: () => void };
const on = new Set<Film>();
let now: Film | null = null;
let hot: Film | null = null;
let quiet = false;
// left alone half way: these still go on to where they began, so nothing ever jumps. two at most
const last: Film[] = [];
const leave = (f: Film) => {
  last.push(f);
  while (last.length > 2) last.shift()!.stop();
};
const back = (f: Film) => last.includes(f) && last.splice(last.indexOf(f), 1);
let wait = 0;

const next = () => {
  clearTimeout(wait);
  if (now || hot || last.length || quiet || !on.size) return;
  const list = [...on];
  now = list[0]!;
  // to the back of the line
  on.delete(now);
  on.add(now);
  now.play();
};
const soon = (ms: number) => (clearTimeout(wait), (wait = window.setTimeout(next, ms)));

/** It is on screen, or no longer. */
export function seen(f: Film, yes: boolean) {
  if (yes === on.has(f)) return;
  if (yes) on.add(f), now || soon(500);
  else {
    on.delete(f);
    if (back(f) || now === f) f.stop();
    if (now === f) (now = null), soon(300);
  }
}
/** It has been round once and is back where it began. */
export function done(f: Film) {
  if (!back(f) && now !== f) return;
  if (now === f) now = null;
  soon(700);
}
export function point(f: Film, yes: boolean) {
  if (yes) {
    if (now && now !== f) leave(now);
    back(f);
    hot = f;
    now = null;
    if (!quiet) f.play();
  } else if (hot === f) {
    hot = null;
    if (!quiet) leave(f);
    soon(900);
  }
}
/** An effect has the whole page: nobody plays until it is over. */
export function hush(yes: boolean) {
  quiet = yes;
  if (yes) [now, hot, ...last.splice(0)].forEach((f) => f?.stop()), (now = null);
  else soon(900);
}
