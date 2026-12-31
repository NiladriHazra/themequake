import { aside, hex, mix, painted, sat, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { ease, inout } from "../core/trail.js";

// nothing of it is ever seen but the eyes: one big torn white shape each side, a point low by the nose, swept up and out to a ragged edge
const EYES = `uniform vec4 u_eye; uniform float u_mad;
const vec2 EYE[9] = vec2[9](vec2(0., -.25), vec2(.02, .08), vec2(.24, .42), vec2(.96, .74), vec2(.87, .52), vec2(.98, .43), vec2(.86, .21), vec2(.70, -.02), vec2(.38, -.21));
float eyes(vec2 p) {
  p = (p - u_eye.xy) / u_eye.z; float side = p.x < 0. ? -1. : 1.; p.x = abs(p.x) - .13;
  p += (vec2(fbm4(p * 3. + side * 4. + T * .7), fbm4(p * 3. + 9. - T * .6)) - .5) * .045;
  // the lids close on a line that runs from the nose up to the tip
  const vec2 A = vec2(.826, .563); vec2 v[9];
  for (int i = 0; i < 9; i++) { vec2 e = EYE[i] - EYE[0]; float a = dot(e, A), b = dot(e, vec2(-A.y, A.x)); b *= u_eye.w * (b > 0. ? 1. - .78 * u_mad : 1. - .12 * u_mad); v[i] = EYE[0] + A * a * (.9 + .1 * u_eye.w) + vec2(-A.y, A.x) * b; }
  float d = dot(p - v[0], p - v[0]), s = 1.;
  for (int i = 0, j = 8; i < 9; j = i, i++) { vec2 e = v[j] - v[i], w = p - v[i], b = w - e * clamp(dot(w, e) / max(dot(e, e), 1e-6), 0., 1.); d = min(d, dot(b, b)); bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x); if (all(c) || all(not(c))) s = -s; }
  return (s * sqrt(d) - .012 * min(u_eye.w, 1.) + .02 * (1. - ss(0., .12, u_eye.w))) * u_eye.z;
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
    vec3 n = normalize(vec3(-hx, -hy, e * 3.4)), r = reflect(vec3(0., 0., -1.), n);
    float key = pow(max(dot(r, normalize(vec3(-.45, .75, .62))), 0.), 46.) * 1.7;
    float strip = pow(max(dot(r, normalize(vec3(.85, -.1, .42))), 0.), 22.) * .4;
    float box = ss(.55, .72, r.y) * (1. - ss(.5, .95, abs(r.x * 1.1 + .1))) * .16;
    float fr = pow(1. - n.z, 3.);
    vec3 s = u_goo * (.4 + 1.1 * h) + u_sheen * (fr * .42 + box) * u_gloss + vec3(1., .99, .97) * (key + strip) * u_gloss;
    s += Was(p + n.xy * .35) * .05 * fr;
    if (D < .02) {
      // milky and wet, only just rounded, darker where it goes in under the lid
      float S = sat(-D / (.10 * u_eye.z)), dome = sqrt(max(1. - (1. - S) * (1. - S), 0.)); vec3 N = normalize(vec3(G / e * (1. - S) * .8, .5 + dome)), q = reflect(vec3(0., 0., -1.), N);
      vec3 w = u_white * mix(vec3(.50, .56, .70), vec3(1.), ss(0., .55, S)) * (.90 + .10 * sat(.5 + N.y));
      w *= .95 + .08 * fbm4(p * 6. / u_eye.z); w += pow(max(dot(q, normalize(vec3(-.45, .75, .62))), 0.), 40.) * .5 * u_gloss;
      s = mix(s, w, ss(.004, -.004, D));
    }
    col = mix(col, s, m);
  }
  o = vec4(max(col, vec3(0.)), 1.);
}`;

// what the eyes are doing: [when, open, narrowed, look x, look y]
const ACT = [[0.36, 0, 0.3, 0, 0], [0.385, 0.16, 0.9, 0, 0], [0.41, 0.1, 0.9, 0, 0], [0.445, 1.08, 0, 0, 0.02], [0.47, 1, 0, 0, 0], [0.485, 0.9, 0.2, -0.16, 0.05], [0.525, 0.95, 0.15, -0.16, 0.05], [0.545, 0.88, 0.2, 0.15, -0.04], [0.585, 0.95, 0.15, 0.15, -0.04], [0.61, 1, 0.3, 0, 0], [0.65, 0.66, 1, 0, -0.03], [0.72, 0.62, 1, 0, -0.03], [0.77, 1.05, 0.1, 0, 0], [0.87, 1, 0, 0, 0], [0.885, 0.05, 0.4, 0, 0], [0.9, 0.95, 0, 0, 0], [0.925, 0.9, 0.5, 0, 0], [0.955, 0, 1, 0, 0]];
const act = (t) => {
  let i = 0;
  while (i < ACT.length - 1 && ACT[i + 1][0] <= t) i++;
  const a = ACT[i], b = ACT[Math.min(i + 1, ACT.length - 1)], k = b === a ? 0 : inout(sat((t - a[0]) / (b[0] - a[0])));
  return a.map((v, n) => mix(v, b[n], k));
};

export default define({
  id: "symbiote",
  name: "Symbiote",
  line: "Black goo swallows your page. Two eyes open in it, and look at you.",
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
      const u = { ...base, u_eye: eye, u_mad: mad, u_out: out, u_back: back, u_shut: ss(0.93, 0.972, t), u_tendrils: opts.tendrils, u_goo: hex(opts.goo), u_sheen: hex(opts.sheen), u_white: hex(opts.eyes), u_gloss: opts.gloss };
      const wet = aside(k, 1, () => (tools.goo(u), full.draw()));
      tools.wet({ ...u, u_wet: wet });
      full.draw();
      return { bloom: 0.25 };
    };
  },
});
