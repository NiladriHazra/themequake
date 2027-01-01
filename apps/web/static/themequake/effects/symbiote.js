import { aside, hex, mix, painted, sat, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { ease, inout } from "../core/trail.js";

// nothing of it is ever seen but the eyes. one big white shape each side, drawn with curves: a long tear down by the nose, a brow that sweeps up, and an outer edge torn into flames
const CURVES = [
  [[-0.08, 0.1], [0.2, 0.36]], [[0.5, 0.64], [1.1, 0.72]], [[0.99, 0.6], [0.98, 0.49]], [[1.04, 0.45], [1.15, 0.43]], [[1.03, 0.34], [0.99, 0.23]],
  [[1.02, 0.17], [1.08, 0.11]], [[0.95, 0.06], [0.84, -0.05]], [[0.62, -0.23], [0.32, -0.19]], [[0.14, -0.18], [0, -0.38]],
];
const STEPS = [7, 7, 3, 3, 4, 3, 4, 5, 4], M = STEPS.reduce((a, b) => a + b);
const OUTLINE = [];
CURVES.reduce((a, [c, b], n) => {
  for (let i = 1; i <= STEPS[n]; i++) { const k = i / STEPS[n], r = 1 - k; OUTLINE.push([0, 1].map((q) => r * r * a[q] + 2 * r * k * c[q] + k * k * b[q])); }
  return b;
}, [0, -0.38]);
// the lids close on a line that runs from the nose up to the tip
const AX = [0.86, 0.51], ROOT = [0.06, -0.14];
const lids = (open, mad) => Float32Array.from(OUTLINE.flatMap((p) => {
  const e = [p[0] - ROOT[0], p[1] - ROOT[1]], a = e[0] * AX[0] + e[1] * AX[1];
  const b = (e[1] * AX[0] - e[0] * AX[1]) * open * (1 - (e[1] * AX[0] - e[0] * AX[1] > 0 ? 0.74 : 0.08) * mad), l = a * (0.92 + 0.08 * Math.min(open, 1));
  return [ROOT[0] + AX[0] * l - AX[1] * b, ROOT[1] + AX[1] * l + AX[0] * b];
}));
const EYES = `uniform vec4 u_eye; uniform vec2 u_lid[${M}]; uniform float u_string;
float eyes(vec2 p) {
  p = (p - u_eye.xy) / u_eye.z; float side = p.x < 0. ? -1. : 1.; p.x = abs(p.x) - .11;
  vec2 c = p - vec2(.5, .18); float away = length(c) - .95; if (away > .7) return (away + .1) * u_eye.z;
  p += (vec2(fbm4(p * 3. + side * 4. + T * .7), fbm4(p * 3. + 9. - T * .6)) - .5) * .03;
  float d = 9., s = 1.;
  for (int i = 0, j = ${M - 1}; i < ${M}; j = i, i++) { vec2 e = u_lid[j] - u_lid[i], w = p - u_lid[i], b = w - e * clamp(dot(w, e) / max(dot(e, e), 1e-6), 0., 1.); d = min(d, dot(b, b)); bvec3 q = bvec3(p.y >= u_lid[i].y, p.y < u_lid[j].y, e.x * w.y > e.y * w.x); if (all(q) || all(not(q))) s = -s; }
  d = s * sqrt(d) - .006 * min(u_eye.w, 1.) + .02 * (1. - ss(0., .12, u_eye.w));
  // goo that still sticks the lids together, pulled thin in the middle until it snaps
  if (u_string > 0. && d < .1) { vec2 A = vec2(${AX}), e = p - vec2(${ROOT}); float a = dot(e, A), b = dot(e, vec2(-A.y, A.x)); for (int i = 0; i < 5; i++) { float n = float(i) + side * 3., r = hash(n + 20.), r2 = hash(n + 51.), x = .12 + .20 * float(i) + .13 * r + .5 * b * (r2 - .5); float k = u_string * (.7 + .9 * r2) - .25 * r; if (k > 0.) d = -smin(-d, -(k * (.014 + .045 * r2 * r2) * (.35 + 9. * b * b) - abs(a - x)), .05); } }
  return mix(d, away + .1, ss(.2, .7, away)) * u_eye.z;
}
`;

// how far the goo has got, and how thick it lies. worked out once at half size, read many times
const GOO = `${EYES}uniform float u_tendrils,u_out,u_back,u_shut;
float field(vec2 p) {
  vec2 q = vec2(fbm4(p * 1.2 + T * .12), fbm4(p * 1.2 + 8. - T * .1)) - .5;
  float v = 1. - abs(2. * fbm4(p * u_tendrils * .34 + q * 2.4 + vec2(0., -T * .08)) - 1.);
  v = v * v * v * v * v;
  float far = length(vec2(asp + abs(O.x), 1. + abs(O.y))) + 1.;
  float out1 = far * (u_out * u_out * .55 + u_out * .45) - length(p - O) - .95 * (1. - v);
  // it leaves by running back into the eyes, and is the lids round them at the very end
  float wide = asp + 1.9;
  float in1 = u_back > 0. ? wide * (1. - u_back) - eyes(p) - .95 * (1. - v) * ss(0., .15, u_back) * (1. - .93 * ss(.6, 1., u_back)) + .13 * u_eye.z * ss(.5, 1., u_back) - .3 * u_shut * u_eye.z : 9.;
  return min(out1, in1) - .02;
}
float height(vec2 p, float f) {
  vec2 q = p * 1.25 + vec2(fbm4(p * 1.1 - T * .22), fbm4(p * 1.1 + 4. + T * .18)) * 1.5;
  float r = 1. - abs(2. * fbm4(q) - 1.);
  return ss(-.01, .34, f) * (.4 + .6 * r * r) + .012 * vn(q * 6.) * ss(.05, .4, f);
}
void main() { vec2 p = start(); float f = field(p); o = vec4(f > -.02 ? height(p, f) : 0., f, 0., 1.); }`;

const WET = `${EYES}uniform sampler2D u_wet; uniform float u_gloss,u_back; uniform vec3 u_goo,u_sheen,u_white;
vec2 wet(vec2 p) { vec2 k = toP(p) / u_size; k.y = 1. - k.y; return texture(u_wet, k).rg; }
// the words of the page, as something the goo can cling to
float word(vec2 p, float lod) { vec2 uv = toP(p) / u_size; vec3 k = vec3(.3, .59, .11); float a = abs(dot(textureLod(u_old, uv, lod).rgb - textureLod(u_old, vec2(.5), 12.).rgb, k)), b = abs(dot(textureLod(u_new, uv, lod).rgb - textureLod(u_new, vec2(.5), 12.).rgb, k)); return ss(.10, .62, mix(a, b, ss(.42, .62, t))); }
void main() {
  vec2 p = start(), at = wet(p), from = u_back > 0. ? u_eye.xy : O;
  float f = at.y, m = ss(-.004, .006, f), e = .0055;
  // the page puckers just ahead of the goo, and is sucked after it when it leaves
  vec2 dir = normalize(p - from + 1e-4); float near = exp(min(f, 0.) * 9.) * ss(0., .06, t);
  vec2 P = p + dir * near * .055;
  vec3 col = u_back > 0. ? Next(P) : Was(P);
  col *= 1. - .55 * exp(min(f, 0.) * 22.) * ss(0., .05, t);
  if (m > 0.) {
    float h = at.x, hx = wet(p + vec2(e, 0.)).x - h, hy = wet(p + vec2(0., e)).x - h, D = 9.; vec2 G = vec2(0.);
    if (u_eye.w > .002) { D = eyes(p); G = vec2(eyes(p + vec2(e, 0.)), eyes(p + vec2(0., e))) - D; float L = D / u_eye.z, lid = exp(-pow((L - .055) * 17., 2.)) * -34. * (L - .055); hx += G.x * lid * .5; hy += G.y * lid * .5; }
    // it is a skin over the page: every letter stands up under it, and it slides a little over them
    vec2 on = p + vec2(hx, hy) * .22; float over = ss(.0, .22, f) * ss(.02, .30, D / max(u_eye.z, .01)), g = .0042; float w0 = word(on, 1.6) * over; hx += (word(on + vec2(g, 0.), 1.6) * over - w0) * .030; hy += (word(on + vec2(0., g), 1.6) * over - w0) * .030;
    vec3 n = normalize(vec3(-hx, -hy, e * 3.4)), r = reflect(vec3(0., 0., -1.), n);
    float key = pow(max(dot(r, normalize(vec3(-.45, .75, .62))), 0.), 46.) * 1.7;
    float strip = pow(max(dot(r, normalize(vec3(.85, -.1, .42))), 0.), 22.) * .4;
    float box = ss(.55, .72, r.y) * (1. - ss(.5, .95, abs(r.x * 1.1 + .1))) * .16;
    float fr = pow(1. - n.z, 3.);
    vec3 s = u_goo * (.4 + 1.1 * h) + u_sheen * (fr * .42 + box) * u_gloss + vec3(1., .99, .97) * (key + strip) * u_gloss;
    s += Was(p + n.xy * .35) * .05 * fr;
    s += u_sheen * w0 * (.16 + .16 * sat(n.y + .3)) * u_gloss;
    if (D < .02) {
      // a wet pearl: blue in the corners, white hot in the middle, one soft window in it, and fine roots of goo creeping in from the lid
      float S = sat(-D / (.11 * u_eye.z)), dome = sqrt(max(1. - (1. - S) * (1. - S), 0.)); vec2 z = (p - u_eye.xy) / u_eye.z; z.x = abs(z.x) - .11; vec3 N = normalize(vec3(G / e * (1. - S) * .9 + (z - vec2(.5, .2)) * .35, .45 + dome)), q = reflect(vec3(0., 0., -1.), N);
      float up = sat(.5 + (z.y - .15) * .9);
      vec3 w = mix(u_white * vec3(.40, .50, .74), u_white * 1.08, ss(0., .62, S)) * mix(.84, 1.04, up);
      w *= .96 + .06 * fbm4(z * 7.);
      float root = 1. - abs(2. * fbm4(z * vec2(9., 7.) + 3. + sign(p.x - u_eye.x) * 7.) - 1.); w = mix(w, u_goo + .04, ss(.84, 1., root) * (1. - ss(0., .5, S)) * .85);
      w += pow(max(dot(q, normalize(vec3(-.45, .75, .62))), 0.), 46.) * .8 * u_gloss + u_sheen * pow(1. - N.z, 3.) * .5;
      s = mix(s, w, ss(.004, -.004, D));
    }
    col = mix(col, s, m);
  }
  o = vec4(max(col, vec3(0.)), 1.);
}`;

// what the eyes are doing: [when, open, narrowed, look x, look y]
const ACT = [[0.36, 0, 0.3, 0, 0], [0.385, 0.16, 0.9, 0, 0], [0.41, 0.1, 0.9, 0, 0], [0.452, 1.08, 0, 0, 0.02], [0.474, 1, 0, 0, 0], [0.497, 0.9, 0.2, -0.16, 0.05], [0.527, 0.95, 0.15, -0.16, 0.05], [0.557, 0.88, 0.2, 0.15, -0.04], [0.588, 0.95, 0.15, 0.15, -0.04], [0.617, 1, 0.3, 0, 0], [0.65, 0.66, 1, 0, -0.03], [0.72, 0.62, 1, 0, -0.03], [0.77, 1.05, 0.1, 0, 0], [0.86, 1, 0, 0, 0], [0.882, 0.05, 0.4, 0, 0], [0.908, 0.95, 0, 0, 0], [0.926, 0.9, 0.5, 0, 0], [0.955, 0, 1, 0, 0]];
const act = (t) => {
  let i = 0;
  while (i < ACT.length - 1 && ACT[i + 1][0] <= t) i++;
  const a = ACT[i], b = ACT[Math.min(i + 1, ACT.length - 1)], k = b === a ? 0 : inout(sat((t - a[0]) / (b[0] - a[0])));
  return a.map((v, n) => mix(v, b[n], k));
};

export default define({
  id: "symbiote",
  name: "Symbiote",
  line: "Black goo runs over your page and clings to every word. Two eyes open in it, and look at you.",
  seconds: 3.8,
  ends: 0.975,
  controls: {
    goo: { label: "Goo", type: "color", value: "#07080c" },
    eyes: { label: "Eyes", type: "color", value: "#f4f6ff" },
    sheen: { label: "Sheen", type: "color", value: "#8fb4e8" },
    tendrils: { label: "Tendrils", min: 2, max: 9, step: 0.1, value: 5 },
    size: { label: "Eye size", min: 0.5, max: 1.5, step: 0.05, value: 1 },
    gloss: { label: "Gloss", min: 0.2, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ goo: painted(gl, GOO), wet: painted(gl, WET) }),
  scene({ k, tools, full, w, h, opts }) {
    const size = Math.min(0.72, (w / h) * 0.68) * opts.size;
    return (t, sec, base) => {
      const out = sat(t / 0.33), back = ease(sat((t - 0.66) / 0.2)) * sat((t - 0.655) * 400);
      const [, open, mad, x, y] = act(t);
      const eye = [x * size, 0.02 + y * size, size * (1 + 0.012 * Math.sin(sec * 5)), Math.max(open, 0)];
      const u = { ...base, u_eye: eye, u_lid: lids(Math.max(open, 0), mad), u_string: 1 - ss(0.415, 0.5, t), u_out: out, u_back: back, u_shut: ss(0.93, 0.972, t), u_tendrils: opts.tendrils, u_goo: hex(opts.goo), u_sheen: hex(opts.sheen), u_white: hex(opts.eyes), u_gloss: opts.gloss };
      const wet = aside(k, 1, () => (tools.goo(u), full.draw()));
      tools.wet({ ...u, u_wet: wet });
      full.draw();
      return { bloom: 0.25 };
    };
  },
});
