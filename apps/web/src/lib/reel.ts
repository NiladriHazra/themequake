// who may play. one film at a time takes a turn among those on screen, and the one you point at goes first.
// so however many tiles there are, the page never has more than one or two films to draw
type Film = { play: () => void; stop: () => void };
const on = new Set<Film>();
let now: Film | null = null;
let hot: Film | null = null;
let quiet = false;
let wait = 0;

const next = () => {
  clearTimeout(wait);
  if (now || hot || quiet || !on.size) return;
  const list = [...on];
  now = list[0]!;
  // to the back of the line
  on.delete(now);
  on.add(now);
  now.play();
};
const soon = (ms: number) => (clearTimeout(wait), (wait = window.setTimeout(next, ms)));
const halt = (f: Film | null) => f && f !== hot && f.stop();

/** It is on screen, or no longer. */
export function seen(f: Film, yes: boolean) {
  if (yes === on.has(f)) return;
  if (yes) on.add(f), now || soon(500);
  else {
    on.delete(f);
    if (now === f) (now = null), f.stop(), soon(300);
  }
}
/** It has been round once and is back where it began. */
export function done(f: Film) {
  if (now !== f) return;
  now = null;
  soon(700);
}
export function point(f: Film, yes: boolean) {
  if (yes) {
    const was = now;
    hot = f;
    now = null;
    if (was !== f) halt(was);
    if (!quiet) f.play();
  } else if (hot === f) {
    hot = null;
    f.stop();
    soon(900);
  }
}
/** An effect has the whole page: nobody plays until it is over. */
export function hush(yes: boolean) {
  quiet = yes;
  if (yes) (now ?? hot)?.stop(), (now = null);
  else soon(900);
}
