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
/// Behind the page: a black cat, close up. Mostly you see its eyes, but the light from them finds the fur, the nose and the whiskers.
float oval(vec2 p, vec2 r) { float k = length(p / r); return k * (k - 1.) / max(length(p / (r * r)), 1e-3); }
vec3 lair(vec2 at, vec3 eye, vec2 cutAt) {
  vec2 p = at / min(1., asp / .86); p.y += .012 * sin(T * 2.2);
  float shut = 1. - ss(.075, .15, t) * (1. - sin(sat((t - .655) / .06) * PI)) * (1. - ss(.79, .85, t));
  float awake = 1. - shut, sly = ss(.56, .62, t) * (1. - ss(.66, .70, t)) * .35;
  // it follows the claw down, then looks straight at you
  vec2 toward = clamp(cutAt * .5, vec2(-.05), vec2(.05)) * (1. - ss(.40, .50, t));
  vec2 m = vec2(abs(p.x), p.y); float side = p.x < 0. ? -1. : 1.;
  // the head, and two ears that turn a little
  float head = oval(p - vec2(0., -.03), vec2(.79 - .13 * ss(-.10, -.60, p.y), .66)); vec2 e = turn(-.30 + .05 * sin(T * 3. + side), m - vec2(.47, .50)); float ear = smin(9., -smin(-dot(vec2(abs(e.x), e.y), vec2(.90, .43)) + .205, e.y + .12, .10), .01);
  float face = smin(head, ear, .12);
  vec2 from = m - vec2(.06, -.16); float an = atan(from.y, from.x), far = length(from);
  float hair = vn(vec2(an * 46., far * 7.)) * .6 + vn(vec2(an * 110. + 9., far * 13.)) * .4;
  vec3 dark = vec3(.010, .010, .014), c = dark;
  vec2 eyeAt = m - vec2(.40, .10); float glow = exp(-dot(eyeAt, eyeAt) * 6.) * awake;
  float body = ss(.02, -.03, face + (hair - .5) * .05);
  vec3 coat = u_fur * (.25 + .9 * hair) * (.35 + .9 * ss(-.7, .7, p.y)) + eye * (.02 + .15 * hair * hair) * glow;
  coat += mix(vec3(.30, .34, .46), eye, .25) * exp(-abs(face + .03) * 20.) * hair * .55;
  // inside of the ear, the bridge of the nose, the muzzle
  coat = mix(coat, vec3(.20, .10, .12) * (.5 + .7 * hair), ss(.0, -.09, ear + .07) * ss(.52, .62, p.y) * .7);
  // two soft pads lit from above, rows of whisker roots, a chin, and the line of the mouth curling up between them
  vec2 pad = (m - vec2(.112, -.350)) / vec2(.150, .112); float dome = sat(1. - dot(pad, pad)), bulge = sqrt(dome), chin = sat(1. - dot((p - vec2(0., -.490)) / vec2(.115, .065), (p - vec2(0., -.490)) / vec2(.115, .065)));
  float nap = vn(vec2((m.x - .05) * 34. + (p.y + .25) * 12., p.y * 70. + m.x * 26.)) * .5 + .5 * hair;
  coat += (u_fur * 1.1 + .022) * (ss(0., .8, dome) * (.35 + .75 * sat(.55 + pad.y * .6)) + ss(0., .7, chin) * .45) * (.35 + .85 * nap);
  for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec2 dot_ = m - vec2(.115 + .034 * float(j) + .008 * float(i), -.318 - .026 * float(i) + .006 * float(j)); coat *= 1. - .55 * ss(.0055, .002, length(dot_)); }
  float grin = abs(p.y + .418 - .030 * (1. - cos(m.x * 21.)) * .5 - m.x * .05) + 9. * max(m.x - .155, 0.);
  coat *= 1. - .85 * ss(.0075, .0015, m.x) * ss(-.262, -.275, p.y) * ss(-.424, -.414, p.y); coat *= 1. - .85 * ss(.010, .002, grin) * ss(.165, .09, m.x);
  vec2 no = p - vec2(0., -.235); float nose = smin(oval(no - vec2(0., .008), vec2(.075, .034)), oval(no - vec2(0., -.022), vec2(.030, .034)), .03); vec3 pink = vec3(.34, .17, .18) * (.55 + 9. * max(no.y + .03, 0.)) + vec3(.5) * ss(.022, .0, length((no - vec2(-.022, .020)) * vec2(.7, 1.6)));
  pink *= 1. - .8 * ss(.016, .004, length((abs(no.x) - .034) * vec2(1.) + 0.) + abs(no.y + .004) * .6); coat = mix(coat, pink, ss(.004, -.006, nose));
  c = mix(c, coat, body);
  // whiskers, one side and the other, moving when it breathes
  for (int i = 0; i < 4; i++) { float n = float(i), x = (m.x - .17) / .72; if (x < 0. || x > 1.) continue; float y = -.335 - n * .030 + x * (.20 - n * .105) - x * x * (.10 + .015 * n) + .010 * sin(T * 2.6 + n + side); c += mix(vec3(.55), eye, .3) * ss(.0045 * (1.1 - x), .0, abs(p.y - y) - .0012) * (1. - x * .6) * (.25 + .6 * ss(1.1, .2, x)) * ss(0., .10, x); }
  // the eyes. round, a dark rim, a corner that runs down to the nose
  vec2 r = turn(.26, eyeAt); float w = .245, x = r.x / w; float k = max(1. - x * x, 0.);
  float up = (.190 * pow(k, .62) + .018 * x) * mix(1., .0, shut) * (1. - sly) - .02 * shut * k, lo = -(.165 * pow(k, .72) + .03 * max(-x, 0.) * k) * mix(1., .0, shut) * (1. - .5 * sly) - .02 * shut * k - .002;
  float d = max(max(r.y - up, lo - r.y), abs(r.x) - w), duct = length((r - vec2(-w - .012, -.012)) * vec2(.8, 1.6));
  c *= 1. - .92 * ss(.040, .008, min(d, duct - .012)); c += eye * exp(-max(d, 0.) * 9.) * .13 * awake;
  if (d < 0.) {
    vec2 o = r - vec2(toward.x * side, toward.y + .005); o.y *= .97; float l = length(o), a = atan(o.y, o.x);
    vec2 up2 = turn(-.26, o); float fibre = vn(vec2(a * 15. + 40., l * 5.)) * .5 + vn(vec2(a * 42. + 90., l * 9.)) * .35 + vn(vec2(a * 90., 3.)) * .15;
    // amber round the slit, the colour itself, deep at the rim, and a dark ring to end it
    vec3 iris = mix(mix(eye, vec3(1., .78, .22), .62) * 1.15, eye, ss(.05, .13, l)); iris = mix(iris, eye * vec3(.16, .34, .30), ss(.11, .205, l)); iris *= .62 + .75 * fibre; iris *= 1. - .85 * ss(.185, .215, l);
    iris *= .8 + .5 * ss(.10, -.16, o.y);
    float wide = mix(.105, .024, ss(.42, .54, t)) * (1. + .05 * sin(T * 5.)), v = sat(1. - pow(abs(up2.y) / .168, 2.)), slit = abs(up2.x) - wide * v;
    iris += mix(eye, vec3(1., .9, .5), .5) * exp(-max(slit, 0.) * 60.) * .25; iris *= ss(-.002, .008, slit);
    // the lid throws a shadow, the eye is wet
    iris *= .22 + .78 * ss(0., .085, up - r.y); iris *= .5 + .5 * ss(0., .03, -d);
    vec2 win = turn(-.15, o - vec2(-.060 * side, .070)); iris += vec3(.93, .97, 1.) * (ss(.036, .018, length(win * vec2(1., 1.25))) * .95 + ss(.016, .006, length(o - vec2(.062 * side, -.070))) * .4);
    iris += mix(vec3(.8), eye, .5) * ss(.030, .0, abs(length(o - vec2(0., .02)) - .15)) * ss(-.04, -.15, o.y) * .22;
    c = mix(c, iris, ss(0., .007, -d) * ss(0., .12, awake));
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
cy = mix(cy, -1.16, rush);
// how deep it has cut stays, the paw does not: it draws back up and out, and the strips go with it
float deep = cy, back = sat((t - .305) / .15); back = back * back * back * (back * (6. * back - 15.) + 10.); cy = mix(cy, 2.5, back);
float jolt = exp(-pow((t - .235) / .045, 2.));
vec2 p = p0 + vec2(sin(T * 71.), cos(T * 83.)) * .012 * jolt;
float pressed = ss(.085, .10, t);
float cutY = mix(3., deep + .08, pressed);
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
if (t < .455) {
vec2 along = normalize(vec2(slope, 1.));
vec2 home = vec2(lane(1.5, cy), cy);
vec2 q = p - home; q = vec2(q.x * along.y - q.y * along.x, dot(q, along));
float g = gap / .21;
q /= g;
float push = ss(.09, .13, t) * (1. - ss(.0, .25, back));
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
