/** Runs a job when it is its turn, one at a time. rank: 0 somebody is waiting for it, 1 the first thing on the page, 2 what may be pressed next, 3 what can be seen, 4 what comes later. Only 0 goes on while the page scrolls or an effect plays. */
export function turn<T>(job: () => T | Promise<T>, rank?: number, tag?: string | null): Promise<T>;
export function rush(tag: string): void;
export function hold(f: () => boolean): void;
