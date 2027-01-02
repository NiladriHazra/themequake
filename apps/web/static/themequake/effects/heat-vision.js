import { aside, hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

const TRAIL = `uniform float u_burn;
vec2 look(float s) {
return vec2(sin(s * PI * 3.2 - .9) * asp * .74, mix(.72, -.72, s) + .1 * sin(s * 21.));
}
void main() {
vec2 p = start(); float burn = u_burn, s = sat((t - .09) / .62), on = step(.0001, s);
float f = -9.;
float heat = 0.;
// one unbroken line: the way from each look to the next, not a dot at every look
vec2 A = look(0.);
for (int i = 1; i < 64; i++) {
float k0 = float(i - 1) / 63.;
if (k0 > s) { break; }
float k1 = min(float(i) / 63., s);
vec2 B = look(k1), v = B - A;
float h = sat(dot(p - A, v) / max(dot(v, v), 1e-6)), k = mix(k0, k1, h);
float age = (s - k) + max(t - .71, 0.) * 2.4;
float d = length(p - A - v * h);
A = B;
f = max(f, (.018 + age * .62 * burn + age * age * 1.9 * burn) * on - d);
heat += exp(-d * 7. - age * 7.) * .12;
}
o = vec4(f, heat, 0., 1.);
}`;
const F = `uniform sampler2D u_trail;uniform vec3 u_beam;uniform vec3 u_ember;uniform float u_width;uniform float u_burn;uniform float u_haze;
vec2 look(float s) {
return vec2(sin(s * PI * 3.2 - .9) * asp * .74, mix(.72, -.72, s) + .1 * sin(s * 21.));
}
void main() {
vec2 p = start();
vec3 beam = u_beam;
vec3 ember = u_ember;
float width = u_width;
float burn = u_burn;
float haze = u_haze;
float s = sat((t - .09) / .62);
float fire = ss(.06, .09, t) * (1. - ss(.70, .74, t));
float on = step(.0001, s);
vec2 spot = look(s);
// How long ago did the beam pass, and how far has the burn eaten since?
vec2 mark = texture(u_trail, vec2(v_uv.x, 1. - v_uv.y)).rg; float f = mark.x, heat = mark.y;
float ns = fbm4(p * 5. + 3.) * .62 + fbm4(p * 17.) * .38;
f += (ns - .52) * .24 * ss(0., .03, s) * ss(-.25, .12, f);
heat = min(heat * fire, 1.2);
vec2 wob = vec2(vn(p * 11. + vec2(0., -T * 7.)), vn(p * 11. + vec2(5., -T * 8.))) - .5;
// Paper browns, chars, glows, then it is gone.
float edge = -f;
vec2 curl = normalize(p - spot + 1e-4) * exp(-max(edge, 0.) * 16.) * .03 * on;
vec3 a = Was(p + wob * .03 * haze * heat + curl);
a = mix(a, a * vec3(.62, .36, .18), (1. - ss(0., .2, edge)) * .9 * on);
a = mix(a, vec3(.018, .011, .009), (1. - ss(.012, .075, edge)) * on);
float crack = ss(.62, .8, vn(p * 42.) * .6 + vn(p * 19.) * .55) * (1. - ss(.01, .09, edge)) * step(0., edge);
float hot = exp(-abs(edge) * 62.) * on;
a += ember * crack * .9 * (.6 + .4 * sin(T * 13. + ns * 30.));
vec3 b = Next(p) * (1. - .5 * exp(-max(f, 0.) * 17.) * (1. - ss(.85, 1., t)));
vec3 c = mix(a, b, ss(-.004, .006, f));
vec3 glow = mix(beam, ember, ss(0., .35, hot));
glow = mix(glow, vec3(1., .93, .7), ss(.55, 1., hot));
c = mix(c, glow * 1.25, sat(hot * 1.15) * (1. - ss(.93, 1., t)));
c += ember * exp(-abs(edge) * 9.) * .24 * on * (1. - ss(.8, 1., t));
// Smoke, under the light.
float sm = fbm4(vec2(p.x * 2.2 + wob.x * .2, p.y * 1.5 - T * 1.1) + fbm4(p * 2. + T * .2)) * exp(-abs(edge) * 3.5) * ss(.1, .3, t) * (1. - ss(.75, .97, t));
c = mix(c, vec3(.26, .23, .22), sat(sm * .62 - .08));
if (fire > 0.) {
for (int i = 0; i < 22; i++) {
float n = float(i);
float life = fract(T * (1.2 + h1(n)) + h1(n + 9.));
float born = max(s - life * .05, 0.);
vec2 v = (vec2(h1(n + 71. * floor(T * 1.3)), h1(n + 31. + 53. * floor(T * 1.7))) - vec2(.5, .25)) * vec2(1.9, 1.6);
vec2 x = look(born) + v * life - vec2(0., 1.4 * life * life);
vec2 dv = normalize(v - vec2(0., 2.8 * life));
vec2 r = p - x;
float d = length(vec2(dot(r, dv) * .22, dot(r, vec2(-dv.y, dv.x))));
c += mix(ember, vec3(1., .9, .6), 1. - life) * sat(.00055 / (d * d * 60. + .0009)) * (1. - life) * fire;
}
// The beams: wide at your eyes, needle-thin at the page.
for (int i = 0; i < 2; i++) {
vec2 e = vec2((float(i) * 2. - 1.) * (asp * .22 + .12), -1.25);
vec2 d = spot - e;
float L = length(d); d /= L;
vec2 r = p - e;
float x = dot(r, d);
float y = abs(dot(r, vec2(-d.y, d.x)));
float w = mix(.085, .011, sat(x / L)) * width * (1. + .13 * sin(x * 34. - T * 70.));
float within = 1. - ss(L - .012, L + .012, x);
float core = (1. - ss(w * .20, w * .55, y)) * within;
float halo = exp(-y / w * 1.9) * within;
c = mix(c, beam, sat(halo * .95) * fire);
c = mix(c, mix(beam, vec3(1., .99, .96), .97) * 1.15, core * fire);
c += beam * exp(-y * 9.) * within * .05 * fire;
}
float r = length(p - spot);
c += (vec3(1., .86, .62) * exp(-r * r * 900.) * 1.6 + beam * .018 / (r + .05) + ember * .01 / (r + .03)) * fire;
}
// Your pupils light the lower edge.
c += beam * exp(-length((p - vec2(0., -1.35)) * vec2(1.28 / asp, 1.)) * 3.4) * .3 * ss(0., .08, t) * (1. - ss(.68, .76, t));
c = mix(Was(p), c, ss(0., .05, t));
o = vec4(max(mix(c, Next(p), ss(.94, 1., t)), vec3(0.)), 1.);
}`;

export default define({
  id: "heat-vision",
  name: "Heat Vision",
  line: "You look at the page. The page catches fire.",
  seconds: 1.95,
  beats: [[0, 0.02], [1, 0.7]],
  controls: {
    beam: { label: "Beam", type: "color", value: "#ff2a1c" },
    ember: { label: "Ember", type: "color", value: "#ff7a1a" },
    width: { label: "Width", min: 0.4, max: 2.2, step: 0.05, value: 1 },
    burn: { label: "Burn", min: 0.4, max: 2, step: 0.05, value: 1 },
    haze: { label: "Haze", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ trail: painted(gl, TRAIL), paint: painted(gl, F) }),
  scene: ({ k, tools, full, opts }) => (t, sec, base) => {
    const trail = aside(k, 1, () => (tools.trail({ ...base, u_burn: opts.burn }), full.draw()));
    tools.paint({ ...base, u_trail: trail, u_beam: hex(opts.beam), u_ember: hex(opts.ember), u_width: opts.width, u_burn: opts.burn, u_haze: opts.haze });
    full.draw();
    return { bloom: 0.4 };
  },
});
