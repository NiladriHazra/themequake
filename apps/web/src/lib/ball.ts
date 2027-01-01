// the picture of the switch, worked out dot by dot: a stone ball in a groove. by day the light is in front of it and it is full,
// by night the light has gone round behind it and only its edge is lit. everything in between is the same ball under the same light
export const W = 76, H = 40, AIR = 6, R = 20, BALL = 15, GO = W - R * 2;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const len = (a: number, b: number) => Math.sqrt(a * a + b * b);
const clip = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (a: number, b: number, v: number) => ((v = clip((v - a) / (b - a))), v * v * (3 - 2 * v));

// soft marks in the stone
const hash = (x: number, y: number, z: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function noise(x: number, y: number, z: number) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let a = x - X, b = y - Y, c = z - Z;
  a *= a * (3 - 2 * a);
  b *= b * (3 - 2 * b);
  c *= c * (3 - 2 * c);
  const row = (j: number, k: number) => mix(hash(X, Y + j, Z + k), hash(X + 1, Y + j, Z + k), a);
  return mix(mix(row(0, 0), row(1, 0), b), mix(row(0, 1), row(1, 1), b), c);
}
// the colours are in linear light
const lin = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const floor = [lin("#d9d3c1"), lin("#12120f")];
const stone = [lin("#ffc95c"), lin("#fbf6e6")];
const shade = [lin("#c9782e"), lin("#1d1d1b")];
const out = new Uint8ClampedArray(4097);
for (let i = 0; i < 4097; i++) out[i] = (i / 4096) ** (1 / 2.2) * 255;

/** Draws it at x, 0 for day to 1 for night. `roll` is how far the ball has turned, `press` how hard it is held down. */
export function draw(g: CanvasRenderingContext2D, dots: number, x: number, press = 0) {
  const w = Math.round((W + AIR * 2) * dots), h = Math.round((H + AIR * 2) * dots);
  if (g.canvas.width !== w || g.canvas.height !== h) (g.canvas.width = w), (g.canvas.height = h);
  const pic = g.createImageData(w, h), px = pic.data;
  const r = BALL - press * 0.5, bx = R + x * GO, by = H / 2;
  // the light goes round from in front of the ball to behind its shoulder
  const turn = mix(0.42, 1.9, x), lx = Math.sin(turn) * -0.72, ly = Math.sin(turn) * -0.69, lz = Math.cos(turn);
  const day = clip(1 - x);
  const spin = (x * GO) / BALL, cs = Math.cos(spin), sn = Math.sin(spin);
  const blend = ([a, b]: number[][], k: number) => a!.map((v, i) => mix(v, b![i]!, k));
  // the warmth is gone by the time the ball is half way
  const F = blend(floor, x), S = blend(stone, ease(0, 0.7, x)), D = blend(shade, ease(0, 0.62, x));
  const soft = 0.55 / dots;
  for (let j = 0, o = 0; j < h; j++) {
    const Y = (j + 0.5) / dots - AIR;
    for (let i = 0; i < w; i++, o += 4) {
      const X = (i + 0.5) / dots - AIR;
      const cx = Math.min(W - R, Math.max(R, X)), ax = X - cx, ay = Y - H / 2, a = len(ax, ay);
      const inside = ease(soft, -soft, a - R);
      const dx = X - bx, dy = Y - by, d = len(dx, dy);
      // outside there is only the lip, which catches the light along its lower edge
      let red = 1, green = 1, blue = 1, alpha = 0, edge = 1;
      const lip = a - R;
      if (lip > -1 && lip < 2.2) {
        const low = ay / (a || 1);
        const on = lip < 0.4 ? 1 : Math.exp(-(((lip - 0.4) / 0.6) ** 2));
        if (low > 0) alpha = on * low * mix(0.95, 0.24, x);
        else (red = green = blue = edge = 0), (alpha = on * -low * mix(0.12, 0.5, x));
      }
      if (inside > 0) {
        // the groove: steep at its edge and nearly flat in the middle, in the shadow of its own upper lip
        const deep = R - a, wall = Math.exp(-deep / 3.2);
        const up = a ? ay / a : 0;
        let f = mix(1, 0.8, wall) + up * wall * mix(0.2, 0.9, x);
        f *= 1 - 0.5 * Math.exp(-Math.max(0, R - len(ax, ay - 2.5)) / 2.4) * mix(0.55, 0.8, x);
        // the ball keeps light from it: close underneath, and further off to the lower right
        const near = Math.exp(-Math.max(0, d - r) / 1.7);
        const far = ease(r + 7, r - 5, len(dx - 2.2, dy - 4.5));
        f *= (1 - 0.42 * near) * (1 - mix(0.42, 0.6, x) * far);
        // and gives some of its own colour back
        const warm = Math.exp(-Math.max(0, d - r) / 6);
        const cold = warm * ease(0.1, 1, (dx * -0.72 + dy * -0.69) / (d || 1)) * x;
        red = F[0]! * f + S[0]! * (warm * 0.16 * day + cold * 0.085);
        green = F[1]! * f + S[1]! * (warm * 0.1 * day + cold * 0.085);
        blue = F[2]! * f + S[2]! * (warm * 0.05 * day + cold * 0.095);
        const ball = ease(soft, -soft, d - r);
        if (ball > 0) {
          const nx = dx / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          // where this spot is on the stone, which rolls along the groove
          const tx = nx * cs - nz * sn, tz = nx * sn + nz * cs;
          const vein = noise(tx * 2.1 + 9, ny * 2.1 + 4, tz * 2.1 + 7) * 0.65 + noise(tx * 5 + 3, ny * 5 + 8, tz * 5 + 1) * 0.35;
          const mark = ease(0.34, 0.72, vein);
          const face = nx * lx + ny * ly + nz * lz;
          const lit = ease(-0.06, 0.9, face) * (1 - mix(0.13, 0.34, x) * mark);
          // the sky it mirrors: a wide soft window, and a brighter rim where you look along the surface
          const rim = (1 - nz) ** 3;
          const hx = lx, hy = ly, hz = lz + 1, hl = Math.sqrt(hx * hx + hy * hy + hz * hz) || 1;
          const shine = Math.max(0, (nx * hx + ny * hy + nz * hz) / hl) ** 30 * 0.3 * ease(-0.5, 0.5, lz);
          const back = Math.max(0, ny) * rim * 0.9;
          const k = [0, 0, 0];
          for (let c = 0; c < 3; c++) k[c] = mix(D[c]! * mix(0.75, 1, nz), S[c]! * mix(1.04, 1.25, x), lit) + shine + F[c]! * back * mix(0.5, 2.5, x) + rim * 0.02;
          red = mix(red, k[0]!, ball);
          green = mix(green, k[1]!, ball);
          blue = mix(blue, k[2]!, ball);
        }
        const all = inside + alpha * (1 - inside), own = inside / all;
        red = mix(edge, red, own);
        green = mix(edge, green, own);
        blue = mix(edge, blue, own);
        alpha = all;
      }
      px[o] = out[(clip(red) * 4096) | 0]!;
      px[o + 1] = out[(clip(green) * 4096) | 0]!;
      px[o + 2] = out[(clip(blue) * 4096) | 0]!;
      px[o + 3] = alpha * 255;
    }
  }
  g.putImageData(pic, 0, 0);
}
