import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

const F = `uniform vec3 u_eyes;uniform vec3 u_fur;uniform float u_claws;uniform float u_curl;uniform float u_slant;
// Something is behind the page. It puts a paw through, rips four lines, and has a look at you.
float slope;
float gap;
float lane(float k, float y) {
return clamp(O.x, -asp * .35, asp * .35) + (k - 1.5) * gap + slope * y + .018 * sin(y * 5. + k * 1.9) + .007 * sin(y * 17. + k * 4.);
}
float ease(float x) {
float k = sat(x); return k * k * k * (k * (k * 6. - 15.) + 10.); }
float cap(vec2 p, vec2 a, vec2 b, float r1, float r2) {
vec2 ba = b - a;
float h = sat(dot(p - a, ba) / dot(ba, ba));
return length(p - a - ba * h) - mix(r1, r2, h);
}
/// Behind the page: dark, and a pair of eyes.
vec3 lair(vec2 at, vec3 eye, vec2 cutAt) {
vec2 p = at / min(1., asp / .86);
vec3 c = vec3(.012, .012, .016) + eye * .035 * exp(-dot(p, p) * 1.3);
float shut = 1. - ss(.075, .13, t) * (1. - sin(sat((t - .655) / .055) * PI)) * (1. - ss(.775, .825, t));
vec2 toward = clamp(cutAt * .5, vec2(-.075), vec2(.075)) * (1. - ss(.42, .50, t));
for (int i = 0; i < 2; i++) {
float s = float(i) * 2. - 1.;
vec2 q = p - vec2(s * .44, .08); q.x *= s;
vec2 r = turn(.20, q);
float w = .30;
float x = r.x / w;
float k = max(1. - x * x, 0.);
float up = .215 * pow(k, .75) * (1. - shut) + .002;
float lo = -.155 * pow(k, .9) * (1. - shut) - .002;
float d = max(max(r.y - up, lo - r.y), abs(r.x) - w);
c += eye * exp(-max(d, 0.) * 10.) * .17 * (1. - shut);
if (d < 0.) {
vec2 o = r - vec2(toward.x * s, toward.y + .02);
float l = length(o);
vec2 a = normalize(o + 1e-4);
float fibre = vn(a * 13. + 5.) * .6 + vn(a * 31. + l * 6.) * .4;
vec3 iris = mix(eye * .35, eye, ss(.24, .05, l)) * (.55 + .75 * fibre);
iris = mix(iris, mix(eye, vec3(1., .98, .8), .55), exp(-l * l * 70.) * .7);
float wide = mix(.075, .026, ss(.44, .52, t));
float slit = length(vec2(o.x / wide, o.y / .185)) - 1.;
iris *= ss(-.05, .12, slit);
iris *= .35 + .65 * ss(0., .06, -d);
iris += vec3(1.) * ss(.036, .024, length(o - vec2(-.055 * s, .075))) * .95 + vec3(1.) * ss(.016, .009, length(o - vec2(.05 * s, -.05))) * .5;
c = mix(c, iris, ss(0., .006, -d) * (1. - ss(.9, 1., shut)));
}
}
return c;
}
void main() {
vec2 p0 = start();
vec3 eye = u_eyes;
vec3 fur = u_fur;
gap = u_claws * .21;
float curl = u_curl; slope = u_slant * .42;
// The paw comes in, presses, then rips.
float rip = sat((t - .17) / .13);
float rush = rip * rip * (3. - 2. * rip);
float cy = mix(1.75, .34, ease(t / .10)) + .06 * sin(sat((t - .10) / .07) * PI);
cy = mix(cy, -4.6, rush);
float jolt = exp(-pow((t - .235) / .045, 2.));
vec2 p = p0 + vec2(sin(T * 71.), cos(T * 83.)) * .012 * jolt;
float pressed = ss(.085, .10, t);
float cutY = mix(3., cy + .08, pressed);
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
float go = sat((t - .305 - late) / .25);
float slack = ss(.24, .34, t);
float roll = (.050 + .055 * go) * curl;
float f = mix(1. + roll * 1.1, -1. - roll * 3., go * go * (.62 + .38 * go) );
// Torn, not cut: the edge wanders and shows its fibres.
float grain = (vn(p * vec2(30., 46.)) - .5) * .013 + (vn(p * 120.) - .5) * .006;
float open = (.010 + .017 * slack * (.6 + .4 * sin(p.y * 3. + k * 2.))) * ss(cutY - .02, cutY + .5, p.y) + .004 * step(cutY, p.y);
float torn = ss(cutY - .01, cutY + .03, p.y);
float slit = max(near + grain * torn, 0.) - open + (1. - torn) * .05;
float paper = ss(0., .004, slit);
vec3 hole = lair(p, eye, vec2(lane(1.5, cy) , cy));
float day = ss(.81, .93, t);
vec3 c = mix(hole, Next(p), day);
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
c *= 1. - .45 * exp(-(r - roll) / (roll * 1.1)) * paper * (1. - day);
}
// The paw.
if (t < .32) {
vec2 along = normalize(vec2(slope, 1.));
vec2 home = vec2(lane(1.5, cy), cy);
vec2 q = p - home; q = vec2(q.x * along.y - q.y * along.x, dot(q, along));
float g = gap / .21;
q /= g;
float push = ss(.09, .13, t);
q.y /= 1. + .16 * rush * (1. - rush) * 4.;
float hair = (vn(vec2(q.x * 60., q.y * 20.)) - .5) * .013 + (vn(vec2(q.x * 130., q.y * 44.)) - .5) * .010;
float body = smin(cap(q, vec2(0., .62), vec2(.22, 10.), .26, .50), length((q - vec2(0., .44)) * vec2(.84, 1.)) - .285, .16);
float arm = body;
float toe = 9.;
float which = 0.;
vec2 tq = vec2(0.);
for (int i = 0; i < 4; i++) {
float x = float(i) - 1.5;
vec2 at = vec2(x * .21, .22 + x * x * .050);
float l = cap(q, at, at + vec2(-x * .045, .17), .122, .105);
if (l < toe) { toe = l; which = float(i); tq = q - at; }
}
body = smin(body, toe, .030);
float dd = body + hair;
// Claws, under the toes.
float claw = 9.;
float cs = 0.;
for (int i = 0; i < 4; i++) {
float x = float(i) - 1.5;
vec2 o = q - vec2(x * .21, .125 + x * x * .050);
float len = .050 + .125 * push;
float v = sat(-o.y / len);
float bow = .018 * sin(v * PI);
float l = max(abs(o.x - bow) - .034 * sqrt(1. - v) * (1. - v * .35), max(-o.y - len, o.y - .03));
if (l < claw) { claw = l; cs = (o.x - bow) / .034; }
}
float shade = exp(-max(min(dd, claw) , 0.) * 9.) * .40;
c *= 1. - shade;
vec3 horn = mix(vec3(.80, .74, .64), vec3(.22, .17, .14), sat(cs * .75 + .45)) + vec3(.5) * exp(-pow((cs + .35) * 5., 2.));
c = mix(c, horn, ss(.004, -.004, claw));
if (dd < .012) {
float depth = sat(-body / .12);
float strand = vn(vec2(q.x * 60. + q.y * 5., q.y * 9.)) * .6 + vn(vec2(q.x * 140., q.y * 22.)) * .4;
// Each toe is a ball, the back of the paw a bigger one, lit from the upper left.
vec2 ball = tq / .125;
vec3 nn = vec3(ball, sqrt(max(1. - dot(ball, ball), .05)));
vec3 back = vec3(q.x / .36, (q.y - .50) / .55 * step(q.y, .50), .75);
nn = normalize(mix(nn, back, ss(.02, -.10, arm)));
float key = sat(dot(nn, normalize(vec3(-.45, .62, .64))));
vec3 h = fur * (.45 + .9 * strand) * (.50 + .65 * depth);
h += (fur * 1.6 + vec3(.050, .055, .070)) * key * key * (.35 + 1.1 * strand);
float edge = exp(-max(-body, 0.) * 22.);
h += mix(vec3(.42, .48, .62), eye, .18) * edge * (.18 + .75 * strand) * (.45 + .55 * ss(.4, -.4, q.x));
// The folds between the toes.
float seam = min(min(abs(q.x), abs(q.x - .21)), abs(q.x + .21));
h *= 1. - .80 * exp(-seam * 48.) * ss(.48, .30, q.y);
c = mix(c, h, ss(.010, -.006, dd));
}
}
c = mix(Was(p0), c, ss(0., .02, t));
o = vec4(max(mix(c, Next(p0), ss(.95, 1., t)), vec3(0.)), 1.);
}`;

export default define({
  id: "nine-lives",
  name: "Nine Lives",
  line: "Something behind the page puts a paw through it.",
  seconds: 3.26,
  // the last thing to move is gone by here
  ends: 0.96,
  controls: {
    eyes: { label: "Eyes", type: "color", value: "#b8f23c" },
    fur: { label: "Fur", type: "color", value: "#1b1b20" },
    claws: { label: "Spread", min: 0.5, max: 1.6, step: 0.05, value: 1 },
    curl: { label: "Curl", min: 0.4, max: 1.8, step: 0.05, value: 1 },
    slant: { label: "Slant", min: -1, max: 1, step: 0.05, value: 0.5 },
  },
  make: (gl) => ({ paint: painted(gl, F) }),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools.paint({ ...base, u_eyes: hex(opts.eyes), u_fur: hex(opts.fur), u_claws: opts.claws, u_curl: opts.curl, u_slant: opts.slant });
    full.draw();
    return { bloom: 0.5 };
  },
});
