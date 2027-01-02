import { hex, painted } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { knock } from "../core/trail.js";
import paw from "../models/paw.js";

const F = `uniform float u_gap,u_curl,u_slant,u_tip,u_cut,u_press,u_lip;
// A cat reaches over the top of the page, pats it twice, and rips it into strips. The other page was behind it all along.
float slope;
float gap;
float lane(float k, float y) {
return clamp(O.x, -asp * .35, asp * .35) + (k - 1.5) * gap + slope * y + .012 * sin(y * 5. + k * 1.9) + .005 * sin(y * 17. + k * 4.);
}
void main() {
vec2 p0 = start();
gap = u_gap; slope = u_slant * .42;
float curl = u_curl;
// the page gives a little under the pads
vec2 pad = p0 - vec2(lane(1.5, u_tip), u_tip + gap * 1.1); float dent = u_press * exp(-dot(pad, pad) / (gap * gap * 5.));
vec2 p = p0 + pad * dent * .10 + vec2(0., -.010) * u_lip;
float cutY = u_cut;
// Which strip is this, and how far down has it rolled?
float k = 0.;
float near = 9.;
for (int i = 0; i < 4; i++) {
float l = lane(float(i), p.y);
float off = p.x - l;
if (off > 0.) { k = float(i) + 1.; }
near = min(near, abs(off));
}
float late = abs(k - 2.) * .035 + h1(k + 3.) * .045;
float go = sat((t - .375 - late) / .375);
float slack = ss(.31, .42, t);
float roll = (.050 + .055 * go) * curl;
float f = mix(1. + roll * 1.1, -1. - roll * 3., pow(go, 1.55) * (.80 + .20 * go) );
// Torn, not cut: the edge wanders and shows its fibres.
float grain = (vn(p * vec2(30., 46.)) - .5) * .013 + (vn(p * 120.) - .5) * .006;
float open = (.010 + .017 * slack * (.6 + .4 * sin(p.y * 3. + k * 2.))) * ss(cutY - .02, cutY + .5, p.y) + .004 * step(cutY, p.y);
float torn = ss(cutY - .01, cutY + .03, p.y);
float slit = max(near + grain * torn, 0.) - open + (1. - torn) * .05;
float paper = ss(0., .004, slit);
// the other page is right behind it, in the shade of what still hangs there
vec3 c = Next(p);
c *= 1. - .62 * exp(-max(-slit - .002, 0.) * 30.) * ss(.02, -.06, p.y - f) * ss(.98, .80, t);
// Shade the strips throw into the dark.
float r = p.y - f;
if (r < 0.) {
vec3 a = Was(p + vec2(0., 0.));
float lift = exp(r / (roll * 1.6)) * step(.001, go);
a *= 1. - .42 * lift;
a *= 1. - .22 * exp(-max(slit, 0.) * 26.) * slack * ss(cutY, cutY + .4, p.y);
float fibre = (1. - ss(.002, .012, slit)) * ss(cutY, cutY + .06, p.y);
a = mix(a, vec3(.90, .885, .85), fibre * .9);
c = mix(c, a, paper);
}
if (go > 0. && abs(r) < roll) {
// The roll itself: the blank back of the page, wound toward you.
float y = r / roll;
float z = sqrt(1. - y * y);
float th = asin(y);
vec3 ghost = Was(vec2(p.x, f + roll * (PI * .5 + th) + .02));
vec3 b = mix(vec3(.93, .92, .895), ghost, .10);
float light = .30 + .62 * sat(z * .62 + y * .70) + .16 * pow(sat(z * .55 + y * .80), 12.);
b *= light * (.96 + .08 * vn(p * vec2(90., 14.)));
float wound = exp(-pow((y + .62 + .10 * sin(p.x * 9. + k)) * 16., 2.));
b *= 1. - .35 * wound;
c = mix(c, b, paper * ss(1., 1. - .012 / roll, abs(y)));
} else if (go > 0. && r >= roll) {
c *= 1. - .45 * exp(-(r - roll) / (roll * 1.1)) * paper * ss(.98, .80, t);
}
c *= 1. - dent * .16 * (1. + 1.6 * sat(pad.y / gap));
c = mix(Was(p0), c, ss(0., .02, t));
o = vec4(max(mix(c, Next(p0), ss(.95, 1., t)), vec3(0.)), 1.);
}`;

const smooth = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * x * (x * (x * 6 - 15) + 10));
const mix = (a, b, k) => a + (b - a) * k;
const bump = (t, at, wide) => Math.exp(-(((t - at) / wide) ** 2));

export default define({
  id: "nine-lives",
  name: "Nine Lives",
  line: "A cat reaches over the top of your page, pats it twice, and rips it into strips.",
  seconds: 3.4,
  // the last strip is off the page by here
  ends: 0.93,
  controls: {
    fur: { label: "Coat", type: "color", value: "#bd9468" },
    claws: { label: "Paw", min: 0.6, max: 1.5, step: 0.05, value: 1 },
    curl: { label: "Curl", min: 0.4, max: 1.8, step: 0.05, value: 1 },
    slant: { label: "Slant", min: -1, max: 1, step: 0.05, value: 0.35 },
  },
  make: (gl) => ({ paint: painted(gl, F), paw: sculpt(gl, paw) }),
  scene: ({ tools, full, w, h, ox, opts }) => {
    const K = Math.min(h * 0.36, w * 0.62) * opts.claws, slope = opts.slant * 0.42, lean = Math.atan(slope);
    const coat = hex(opts.fur).map((v) => v ** 1.55);
    const pose = (t) => {
      const wind = smooth((t - 0.205) / 0.085), rake = smooth((t - 0.275) / 0.125), out = smooth((t - 0.42) / 0.15);
      const pat = bump(t, 0.118, 0.016) + bump(t, 0.178, 0.016), up = bump(t, 0.148, 0.018) + Math.max(0, wind - rake) * 1.1;
      // in from the top, pat, pat, a stretch, and down
      let tip = mix(1.9, 0.34, smooth(t / 0.105)) + up * 0.07;
      tip = mix(tip, 0.96, wind);
      tip = mix(tip, -1.1, rake);
      const cut = rake > 0 ? tip : 3, low = tip;
      tip = mix(tip, 2.6, out);
      return { tip, cut: t > 0.42 ? low : cut, wind, rake, out, pat, up };
    };
    return {
      before: (t, sec, base) => {
        const s = pose(t);
        if (t < 0.57) tools.paw.ahead(base, put(s));
      },
      draw: (t, sec, base) => {
        const s = pose(t), hit = knock(t - 0.29, 90, 26) * (1 - s.out);
        tools.paint({ ...base, u_gap: (0.224 * 2 * K) / h, u_curl: opts.curl, u_slant: opts.slant, u_tip: s.tip, u_cut: s.cut, u_press: s.pat, u_lip: hit });
        full.draw();
        if (t < 0.57) tools.paw(base, put(s));
        return { bloom: 0.3, shake: [0, -0.004 * hit] };
      },
    };
    function put(s) {
      const y = (h / 2) * (1 - s.tip), mid = Math.min(w / 2 + 0.175 * h * (w / h), Math.max(w / 2 - 0.175 * h * (w / h), ox));
      const x = mid + (slope * s.tip * h) / 2, far = 1.49 * K;
      const open = Math.max(s.wind, 0) * (1 - s.out * 0.7), lift = s.up * 0.06 + s.out * 0.1;
      return {
        x: x + Math.sin(lean) * far, y: y - Math.cos(lean) * far, z: 0.12 + lift, size: K * (1 + lift * 0.5), roll: -lean, yaw: 0, pitch: -0.05 * s.pat + 0.1 * s.up,
        j: [0.15 + 0.85 * open, open, 0.5 * s.pat + 0.35 * s.rake, ...coat, 0.5 * s.up - 0.1 * s.pat], shadow: 1, rim: [0.02, 0.02, 0.025],
      };
    }
  },
});
