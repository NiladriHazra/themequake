// a made thing as a strip of photographs. it draws the one that fits, and between two of them a little of both, so it never steps
const ROW = 8;
const got = new Map<string, Promise<HTMLImageElement>>();
/** The strip, fetched once. */
export function strip(name: string): Promise<HTMLImageElement> {
  let p = got.get(name);
  if (!p) {
    const img = new Image();
    img.decoding = "async";
    img.src = `/page/header/${name}-strip.webp`;
    got.set(name, (p = img.decode().then(() => img)));
    p.catch(() => got.delete(name));
  }
  return p;
}
/** Draws picture number `at`, which may lie between two. */
export function show(g: CanvasRenderingContext2D, img: HTMLImageElement, many: number, at: number) {
  const w = img.naturalWidth / ROW, h = img.naturalHeight / Math.ceil(many / ROW);
  if (g.canvas.width !== w || g.canvas.height !== h) (g.canvas.width = w), (g.canvas.height = h);
  const v = Math.min(many - 1, Math.max(0, at));
  const i = Math.min(many - 2, Math.floor(v));
  const k = v - i;
  g.globalCompositeOperation = "copy";
  const put = (n: number, much: number) => {
    g.globalAlpha = much;
    g.drawImage(img, (n % ROW) * w, Math.floor(n / ROW) * h, w, h, 0, 0, w, h);
    g.globalCompositeOperation = "lighter";
  };
  put(i, 1 - k);
  if (k > 0) put(i + 1, k);
}
