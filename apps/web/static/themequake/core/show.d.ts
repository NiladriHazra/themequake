/** What is known about how heavy an effect is on this machine. step is how much smaller it is drawn: 0 is full size. */
export function work(id: string): { step: number; known: boolean; ms: number };
