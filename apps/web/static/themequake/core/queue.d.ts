/** Runs a job when it is its turn, one at a time. rank: 0 somebody is waiting for it, 1 the first thing on the page, 2 what may be pressed next, 3 what can be seen, 4 what comes later. Only 0 goes on while the page scrolls or an effect plays. */
export function turn<T>(job: () => T | Promise<T>, rank?: number | (() => number), tag?: string | null): Promise<T>;
export function rush(tag: string): void;
/** While this says yes, only what somebody is waiting for goes on. What comes back takes it away again. */
export function hold(f: () => boolean): () => void;
/** True while something on the page is moving that nothing may disturb. */
export function held(): boolean;
/** While `f` says yes, what comes later (4) waits, because more of what can be seen is on its way. Gives back a function that takes it away again. */
export function reserve(f: () => boolean): () => void;
