// the effects that have a card made in the studio (tools/cards): one thing on a quiet wall. at: the moment in the picture,
// or two of them where the way back has another one,
// grid: it lies in the grid and not in the row at the top,
// film: how many seconds its film takes one way, or false while it has none. the others still show the small page they were filmed over
export const cards: Record<string, { at: number | [number, number]; film: false | number; grid?: true }> = {
  hammerfall: { at: 0.4, film: 2.4 },
  tide: { at: 0.2155, film: false },
  "event-horizon": { at: 0.42, film: false },
  poster: { at: 0.4, film: false, grid: true },
  "paper-plane": { at: 0.56, film: false },
  "page-turner": { at: 38 / 108, film: 1.8 },
  kintsugi: { at: 0.5, film: false },
  origami: { at: 0.46, film: false },
  "power-cycle": { at: 0.24, film: false },
  aperture: { at: 0.713, film: false },
  zip: { at: 0.34, film: 2.6 },
};
/** The moment in the picture of an effect. back: on the way from dark to light. */
export const moment = (id: string, best: number, back: boolean) => [cards[id]?.at ?? best].flat()[back ? 1 : 0] ?? [cards[id]?.at ?? best].flat()[0]!;
