// the made things in the header as photographs (tools/header). at rest each is a piece of rest.webp, put there by the style sheet.
// what moves comes from moves.webp and is drawn over that, without a shadow, which stays where it is: it draws the picture that fits, and between two of them a little of both, so it never steps
const DOTS = 3;
let got: Promise<ImageBitmap> | undefined;
const cut = new Map<string, Promise<Strip>>();
type Strip = { img: ImageBitmap; x: number; y: number };
/** The pictures a thing needs, `many` of them, cut from the sheet with every movement. Only these go to the graphics card when it first moves, not the whole sheet. */
export function moves(c: Cells, many: number): Promise<Strip> {
  const key = `${c.x ?? 0} ${c.y}`;
  const has = cut.get(key);
  if (has) return has;
  const [x, y] = [c.x ?? 0, c.y];
  const made = sheet().then(async (all) => {
    const [w, h] = [c.row * c.w * DOTS, Math.ceil(many / c.row) * c.h * DOTS];
    return { img: await createImageBitmap(all, x * DOTS, y * DOTS, Math.min(w, all.width - x * DOTS), Math.min(h, all.height - y * DOTS)), x, y };
  });
  cut.set(key, made);
  made.catch(() => cut.delete(key));
  return made;
}
const sheet = () =>
  (got ??= fetch("/page/header/moves.webp")
    .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
    .then((b) => createImageBitmap(b))
    .catch((e) => ((got = undefined), Promise.reject(e))));

/** Pictures of one size that follow each other on the sheet, in css px. */
export type Cells = { x?: number; y: number; w: number; h: number; row: number; from?: number };
/** A canvas that adds pictures up by their share. */
export function easel(canvas: HTMLCanvasElement, w: number, h: number, { img, x: left, y: top }: Strip, dots = Math.min(DOTS, Math.ceil(devicePixelRatio))) {
  (canvas.width = w * dots), (canvas.height = h * dots);
  // so small a thing is drawn faster by the processor. the graphics card would first have to get ready for every way of mixing, in the middle of a movement
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.globalCompositeOperation = "lighter";
  g.imageSmoothingQuality = "high";
  let lamp: OffscreenCanvasRenderingContext2D | undefined;
  const one = (c: Cells, i: number, much: number, x: number, y: number) => {
    if (much < 0.002) return;
    i += c.from ?? 0;
    g.globalAlpha = Math.min(1, much);
    g.drawImage(img, ((c.x ?? 0) - left + (i % c.row) * c.w) * DOTS, (c.y - top + Math.floor(i / c.row) * c.h) * DOTS, c.w * DOTS, c.h * DOTS, x * dots, y * dots, c.w * dots, c.h * dots);
  };
  return {
    clear: (x = 0, y = 0, a = w, b = h) => g.clearRect(x * dots, y * dots, a * dots, b * dots),
    /** Picture number `at`, which may lie between two. */
    put(c: Cells, at: number, much = 1, x = 0, y = 0) {
      const i = Math.floor(at), k = at - i;
      one(c, i, much * (1 - k), x, y);
      if (k > 0) one(c, i + 1, much * k, x, y);
    },
    /** A little light on what is drawn there. what is pale gets paler, what is black stays black. Round `keep` it fades away, so what stands out there keeps its shadows. */
    shine(x: number, y: number, r: number, much: number, keep: [number, number, number]) {
      if (much < 0.01) return;
      const k = (lamp ??= new OffscreenCanvas(canvas.width, canvas.height).getContext("2d", { willReadFrequently: true })!);
      const pool = (way: GlobalCompositeOperation, ink: string, x: number, y: number, r: number, full: number) => {
        const l = k.createRadialGradient(x * dots, y * dots, 0, x * dots, y * dots, r * dots);
        l.addColorStop(full, ink), l.addColorStop(1, ink + "00");
        (k.globalCompositeOperation = way), (k.fillStyle = l), k.fillRect(0, 0, w * dots, h * dots);
      };
      pool("copy", "#fff4d8", x, y, r, 0), pool("destination-out", "#000000", ...keep, 0.62);
      (g.globalAlpha = much), (g.globalCompositeOperation = "soft-light");
      // only inside the thing: round it there is nothing to light
      g.save(), g.beginPath(), g.roundRect(14 * dots, 14 * dots, (w - 28) * dots, (h - 28) * dots, 18 * dots), g.clip(), g.drawImage(k.canvas, 0, 0), g.restore();
      g.globalCompositeOperation = "lighter";
    },
  };
}
export type Easel = ReturnType<typeof easel>;

/** A value on a spring. */
export class Spring {
  v = 0;
  constructor(public at: number, private stiff: number, private damp: number) {}
  /** Moves on by s seconds. True once it lies still at `to`. */
  go(to: number, s: number, calm = false) {
    if (calm) (this.at = to), (this.v = 0);
    for (let i = 0; i < 4; i++) {
      this.v += ((to - this.at) * this.stiff - this.v * this.damp) * (s / 4);
      this.at += this.v * (s / 4);
    }
    const still = Math.abs(to - this.at) < 0.0015 && Math.abs(this.v) < 0.015;
    if (still) (this.at = to), (this.v = 0);
    return still;
  }
}
/** Runs `step` every frame for as long as it returns true. `wake` starts it again. */
export function motor(step: (s: number) => boolean) {
  let frame = 0, last = 0, over = false;
  const run = (now: number) => {
    const s = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    frame = step(s) ? requestAnimationFrame(run) : 0;
  };
  return {
    wake: () => void (over || (frame ||= ((last = performance.now() - 16), requestAnimationFrame(run)))),
    /** For good. */ stop: () => ((over = true), cancelAnimationFrame(frame)),
  };
}
