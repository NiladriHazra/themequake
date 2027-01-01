/** What is known about how heavy an effect is on this machine. step is how much smaller it is drawn: 0 is full size. */
export interface Work {
  step: number;
  known: boolean;
}
export function work(id: string): Work;
/** Told how long the last frame took, in seconds. Too many late ones and the picture is worked out smaller. */
export function watch(me: Work, seconds: number): void;
/** One run is over: the time to grow back. */
export function rested(me: Work): void;
