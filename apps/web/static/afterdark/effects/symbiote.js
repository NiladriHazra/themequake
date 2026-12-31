import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

const F = `uniform float u_tendrils;uniform float u_teeth;uniform float u_gloss;uniform vec3 u_goo;uniform vec3 u_sheen;
float grow;
float field(vec2 p) {
vec2 q = vec2(fbm4(p * 1.2 + T * .12), fbm4(p * 1.2 + 8. - T * .1)) - .5;
float v = 1. - abs(2. * fbm4(p * u_tendrils * .34 + q * 2.4 + vec2(0., -T * .08)) - 1.);
v = v * v * v * v * v;
return grow - length(p - O) - .95 * (1. - v) - .02;
}
float height(vec2 p) {
float f = field(p);
vec2 q = p * 2.1 + vec2(fbm4(p * 1.6 - T * .16), fbm4(p * 1.6 + 4. + T * .13)) * 1.7;
float r = 1. - abs(2. * fbm4(q) - 1.);
return ss(-.01, .32, f) * (.42 + .58 * r * r) + .05 * fbm4(q * 3.5) * ss(.05, .4, f);
}
void main() {
vec2 p = start();
float teeth = u_teeth;
float gloss = u_gloss;
vec3 goo = u_goo;
vec3 sheen = u_sheen;
float far = length(vec2(asp + abs(O.x), 1. + abs(O.y))) + 1.;
float g = sat(t / .42);
grow = far * (g * g * .55 + g * .45);
float f = field(p);
// The page puckers just ahead of the goo.
vec2 dir = normalize(p - O + 1e-4);
float pucker = exp(-abs(min(f, 0.)) * 9.) * ss(0., .06, t);
vec3 col = Was(p + dir * pucker * .055);
col *= 1. - .55 * exp(min(f, 0.) * 22.) * ss(0., .05, t);
float m = ss(-.004, .006, f);
// Face space. It rushes at the camera once the jaw opens.
float open = ss(.46, .66, t);
float z = exp(3.1 * pow(ss(.52, .95, t), 1.7));
vec2 c = vec2(0., -.27);
vec2 b = (p - c) / z + c;
b += .012 * vec2(sin(T * 2. + b.y * 5.), cos(T * 1.7 + b.x * 4.)) * (1. - open * .6);
if (m > 0.) {
float e = .0055;
float h = height(p);
float hx = height(p + vec2(e, 0.)) - h;
float hy = height(p + vec2(0., e)) - h;
vec3 n = normalize(vec3(-hx, -hy, e * 4.2));
vec3 r = reflect(vec3(0., 0., -1.), n);
float spec = pow(max(dot(r, normalize(vec3(-.45, .75, .62))), 0.), 34.) * 1.6 + pow(max(dot(r, normalize(vec3(.8, -.15, .5))), 0.), 14.) * .28;
float box = ss(.5, .62, r.y) * (1. - ss(.8, .95, abs(r.x * 1.1 + .1))) * .34;
float fr = pow(1. - n.z, 2.2);
vec3 s = goo * (.6 + 1.4 * h) + sheen * (fr * .55 + box) * gloss + vec3(1., .99, .97) * spec * gloss;
// A little of the page still shows in the wet surface.
s += Was(p + n.xy * .35) * .05 * fr;
col = mix(col, s, m);
}
float face = ss(.36, .42, t);
if (face > 0.) {
vec2 q = turn(-.42, vec2(abs(b.x) - .37, b.y - .24));
float lid = ss(.36, .45, t) * (1. - .94 * exp(-pow(abs(t - .475) / .009, 2.)));
float jag = (vn(vec2(q.x * 20., 3. + sign(b.x))) - .5) * .05;
float u = q.x / .31;
float arch = max(1. - u * u, 0.);
float up = .17 * lid * pow(arch, .7) + jag * arch;
float dn = -.075 * lid * arch * (1. + .5 * u) + jag * .7 * arch;
float eye = ((abs(u) < 1.)?(min(up - q.y, q.y - dn)):(-abs(u)));
float em = ss(0., .012, eye);
col = mix(col, mix(vec3(.72, .78, .84), vec3(1.), ss(0., .09, eye)), em * face);
col += sheen * .16 * exp(-max(-eye, 0.) * 16.) * (1. - em) * face * lid;
// Jaw.
float k = b.x / .74;
float a = max(1. - k * k, 0.);
float wide = ss(.4, .47, t);
float grin = -.36 + .23 * k * k;
float U = grin + (.035 + .36 * open) * pow(a, .62) * wide;
float L = grin - (.035 + .62 * open) * pow(a, .62) * wide;
float inside = ((abs(k) < 1.)?(min(U - b.y, b.y - L)):(-1.));
float im = ss(0., .008, inside);
if (im > 0.) {
float depth = ss(0., .3 + .2 * open, inside);
vec3 into = Next(mix(p * 1.22, p, ss(.6, .95, t)));
vec3 throat = mix(vec3(.17, .008, .02), into * mix(.35, 1., depth), max(open * depth, ss(.6, .9, t)));
vec3 mouth = mix(vec3(.42, .03, .06), throat, ss(0., .09, inside));
float x = k * teeth;
float id = floor(x);
float lx = abs(fract(x) - .5) * 2.;
float bite = pow(a, .4) * (.35 + .65 * open);
float len = (.13 + .11 * h1(id + 30.) + .09 * (1. - ss(.4, 1.4, abs(abs(id + .5) - teeth * .3)))) * bite;
float id2 = floor(x + .5);
float lx2 = abs(fract(x + .5) - .5) * 2.;
float len2 = (.09 + .1 * h1(id2 + 60.)) * bite;
float t1 = len * (1. - pow(lx, 1.25)) - (U - b.y);
float t2 = len2 * (1. - pow(lx2, 1.25)) - (b.y - L);
float tm = max(ss(0., .008, t1), ss(0., .008, t2));
float shade = max(t1 / max(len, 1e-4), t2 / max(len2, 1e-4));
vec3 ivory = mix(vec3(.62, .52, .38), vec3(1., .97, .88), ss(0., .55, shade)) * mix(.35, 1., ss(0., .05, inside));
ivory += .35 * pow(max(1. - abs(((t1 > t2)?(lx):(lx2)) - .35) * 5., 0.), 2.);
// Spit.
float sx = b.x * 11.;
float si = floor(sx);
float st = (1. - ss(0., .09 * (.3 + abs(b.y - grin) * 1.6), abs(fract(sx) - .5 + .08 * sin(b.y * 9. + si)))) * step(.62, h1(si + 90.)) * open * (1. - ss(.6, .74, t));
mouth = mix(mouth, vec3(.85, .9, 1.), st * .5);
col = mix(col, mix(mouth, ivory, tm), im);
}
}
o = vec4(max(mix(col, Next(p), ss(.92, 1., t)), vec3(0.)), 1.);
}`;

export default define({
  id: "symbiote",
  name: "Symbiote",
  line: "It pours out of the button, grows a face, and eats the page.",
  seconds: 2.9,
  controls: {
    goo: { label: "Goo", type: "color", value: "#07080c" },
    sheen: { label: "Sheen", type: "color", value: "#8fb4e8" },
    tendrils: { label: "Tendrils", min: 2, max: 9, step: 0.1, value: 5 },
    teeth: { label: "Teeth", min: 5, max: 16, step: 1, value: 9 },
    gloss: { label: "Gloss", min: 0.2, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ paint: painted(gl, F) }),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools.paint({ ...base, u_goo: hex(opts.goo), u_sheen: hex(opts.sheen), u_tendrils: opts.tendrils, u_teeth: opts.teeth, u_gloss: opts.gloss });
    full.draw();
    return { bloom: 0.35 };
  },
});
