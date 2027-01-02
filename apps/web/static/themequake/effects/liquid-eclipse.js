import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

const F = `uniform vec3 u_sun;uniform float u_big;uniform float u_bend;uniform float u_split;uniform float u_wobble;uniform float u_corona;uniform vec3 u_moon;uniform float u_rays;uniform float u_bead;uniform float u_boil;uniform float u_burst;uniform float u_dusk;uniform float u_shine;uniform float u_shade;
// A drop of glass that already holds the other page. Sun and moon meet inside it, then it floods.
vec2 A;
vec2 B;
vec2 tail;
float ra;
float rb;
float rt;
float wobble;
float pop(float x) {
float k = sat(x); return 1. - exp(-6. * k) * cos(k * 9.5) * (1. - k); }
float drop(vec2 p) {
vec2 q = p - A;
float a = atan(q.y, q.x);
float w = (.030 * cos(2. * a + T * 2.4) + .018 * cos(3. * a - T * 3.3) + .010 * cos(5. * a + T * 4.)) * wobble;
float d = length(q) - ra * (1. + w * 2. / max(1., ra * 1.6));
if (rt > .004) { d = smin(d, length(p - tail) - rt, .34); }
if (rb > .004) { d = smin(d, length(p - B) - rb, .26); }
return d;
}
float box(vec2 q, vec2 b, float s) {
vec2 d = vec2(ss(b.x + s, b.x - s, abs(q.x)), ss(b.y + s, b.y - s, abs(q.y)));
return d.x * d.y;
}
void main() {
vec2 p = start();
vec3 sun = u_sun;
float size = u_big;
float bend = u_bend;
float split = u_split;
float fire = u_corona;
float flood = sat((t - .60) / .33);
wobble = u_wobble * (1. - .6 * ss(.34, .5, t)) + flood * .7;
float far = length(vec2(asp, 1.)) + .35;
float r0 = .40 * size * min(1., asp / .72);
A = mix(O, vec2(0.), ss(.12, .36, t));
tail = mix(O, vec2(0.), ss(.15, .38, t));
ra = r0 * pop(t / .22) * (1. - .10 * sin(sat((t - .50) / .12) * PI)) + pow(flood, 2.1) * far;
rt = r0 * .62 * ss(.03, .12, t) * (1. - ss(.26, .44, t));
// The moon arrives in a drop of its own going dark, and leaves in one coming back.
vec2 side = normalize(vec2(-O.x * .8 - .35, -O.y * .7 + .12));
float m = ss(.22, .555, t);
if (D < .5) { m = 1. - ss(.36, .62, t); }
B = mix(side * (asp + 1.1), A, m);
if (D < .5) { B = A + side * (1. - m) * (asp + 1.1); }
rb = r0 * .74 * step(.001, 1. - m) * (1. - ss(.80, .98, m) * .9);
float d = drop(p);
float px = 2. / (u_size.y*u_px);
// Outside: the old page under a soft shadow, with light the drop has gathered.
float there = ss(0., .04, t);
vec3 c = Was(p);
float away = max(d, 0.);
float below = drop(p + vec2(-.03, .055));
c *= 1. - min((.34 * exp(-max(below, 0.) * 11.) + .20 * exp(-away * 34.)) * u_shade, 1.) * there;
c += (sun * .10 + .05) * exp(-pow((below - .035) * 26., 2.)) * step(0., d) * there;
float e = .004;
vec2 g = vec2(drop(p + vec2(e, 0.)) - drop(p - vec2(e, 0.)), drop(p + vec2(0., e)) - drop(p - vec2(0., e)));
g /= max(length(g), 1e-5);
float cover = sat(.5 - d / px) * there;
if (cover > 0.) {
float bev = max(min(ra * .92, mix(.42, .30, flood)), .02);
float h = sat(-d / bev);
float k = pow(1. - h, 1.35);
vec2 n = g * min(k, .985);
float nz = sqrt(1. - dot(n, n));
float lens = bev * bend * .95 * (.35 + .65 * sqrt(max(1. - k * k, 0.)));
// Clear at first: it bends the page it lies on, and the dusk opens from its middle.
float fill = ss(0., .55, ss(.03, .30, t) * 1.7 - k * .85);
vec3 sum = vec3(0.);
vec3 wt = vec3(0.);
for (int i = 0; i < 7; i++) {
float x = float(i) / 6.;
vec3 r = refract(vec3(0., 0., -1.), vec3(n, nz), 1. / (1.30 + .22 * split * x * (1. - .7 * flood)));
vec3 w = max(1. - abs(x - vec3(.08, .5, .92)) * vec3(2.4, 2.6, 2.4), vec3(0.));
vec2 at = p + r.xy / max(-r.z, .2) * lens; sum += w * (fill < 1. ? mix(Was(at), Next(at), fill) : Next(at)); wt += w;
}
vec3 s = sum / wt;
// Depth in the body of the glass.
s = mix(s, s * .80 + vec3(.02, .035, .06), (1. - flood) * .8 * fill);
s *= 1. - .34 * pow(k, 5.) * (1. - flood * .5);
// Sun and moon, hung in the middle of the drop.
// As the drop floods they open with it, and the corona runs out into the rim.
float gone = 1. - ss(.20, .78, flood);
float rs = r0 * .56 * pop((t - .10) / .24) * step(.10, t) * (1. + 5.5 * pow(flood, 1.5));
// The glass keeps its own dusk, so the light has something to shine against.
float bright = ss(.25, .75, dot(s, vec3(.3, .6, .1)));
vec3 dusk = mix(vec3(.030, .045, .085), vec3(.12, .10, .13) + sun * .12, sat(.5 - (p.y - A.y) / max(ra, .1) * .6));
s = mix(s, dusk + s * .10, bright * min(.94 * u_dusk, 1.) * fill * (1. - ss(.10, .62, flood)));
if (rs > .002 && gone > 0.) {
vec2 q = (p - A - n * .03) / rs;
float r = length(q);
vec2 mq = (p - B) / rs;
float mr = length(mq);
vec2 ray = normalize(q + 1e-4);
float hidden = ss(.72, 1., m);
float rays = .35 + .95 * fbm4(ray * 2.6 + vec2(T * .22, r * .35 - T * .5)) * vn(ray * 9. + vec2(3., T * .3));
float air = max(r - 1., 0.);
vec3 halo = sun * exp(-air * 2.6) * .55 + mix(sun, vec3(1.), .45) * exp(-air * 9.) * .55;
halo += mix(sun, vec3(1., .96, .9), .65) * rays * exp(-air * mix(4.5, 1.9, hidden)) * mix(.35, 1.15, hidden) * u_rays;
// Behind the disc there is no light, so the page inside it stays clean as it opens.
s += halo * fire * gone * ss(.93, 1., r);
if (r < 1.) {
float z = sqrt(1. - r * r);
vec2 u = q / (.55 + .45 * z);
float boil = fbm4(u * 5. + vec2(T * .5, -T * .3)) * .6 + fbm4(u * 13. - T * .7) * .4;
vec3 hot = mix(sun * vec3(1., .62, .42), sun, sat(z * 1.5));
hot = mix(hot, vec3(1., .95, .80), sat((.14 + (boil - .5) * u_boil) * 2.3) * (.30 + .70 * z));
s = mix(s, hot * (1. + .25 * z), sat((1. - r) * rs / px) * gone * (1. - hidden * ss(0., .12, flood)));
}
float rm = 1.045;
if (mr < rm) {
vec2 v = mq / rm;
float z = sqrt(max(1. - dot(v, v), 0.));
vec2 u = v / (.5 + .5 * z);
float a = fbm4(u * 3.1 + 7.);
float b = fbm4(u * 3.1 + 7. + vec2(-.05, .05));
float f = fbm4(u * 11. + 2.);
float f2 = fbm4(u * 11. + 2. + vec2(-.12, .12));
vec3 lit = normalize(vec3(A - B, .28 * rs + .02) + vec3(1e-4));
vec3 nn = normalize(vec3(v + vec2(b - a, a - b) * 1.6 + vec2(f2 - f, f - f2) * .5, z + .02));
float day = sat(dot(nn, lit) * 1.15 + .05);
vec3 rock = mix(vec3(.42, .43, .47), vec3(.86, .85, .82), ss(.34, .66, a)) * (.75 + .5 * f) * u_moon;
vec3 moon = rock * (day * (1. - .75 * hidden) + .045) + sun * pow(1. - z, 3.) * .55 * hidden;
moon += vec3(.30, .42, .62) * pow(1. - z, 2.) * .22;
s = mix(s, moon, sat((rm - mr) * rs / px) * gone);
}
// The last bead of sun at the edge.
float bead = exp(-pow((m - .962) / .022, 2.)) * fire;
vec2 at = p - A + side * rs * -1.;
float glint = .010 / (dot(at, at) * 5. + .006) * .55 + .0035 / (abs(at.x) * 6. + abs(at.y) * .5 + .02) + .0035 / (abs(at.y) * 6. + abs(at.x) * .5 + .02);
s += mix(sun, vec3(1.), .75) * glint * bead * u_bead;
}
// A window bent over the surface, and a bright lip where the light grazes it.
vec2 L = normalize(vec2(-.55, .80));
float still = 1. - ss(0., .45, flood);
vec2 w = n - L * .62;
vec2 wq = vec2(dot(w, vec2(L.y, -L.x)), dot(w, L) + .5 * pow(dot(w, vec2(L.y, -L.x)), 2.));
float pane = box(wq, vec2(.30, .085), .02) * (1. - .7 * box(wq - vec2(.07, 0.), vec2(.008, .2), .006));
s += vec3(.95, .98, 1.) * pane * .62 * still * u_shine;
float lip = exp(-pow((-d - 1.6 * px) / (1.5 * px), 2.));
float face = dot(g, L);
s += vec3(.92, .97, 1.) * lip * (.12 + .95 * pow(max(face, 0.), 2.) + .60 * pow(max(-face, 0.), 3.)) * u_shine * (1. - ss(.7, 1., flood) * .6);
s += (vec3(.55, .75, 1.) * .16 + sun * .14 * fire) * exp(d * 18.) * (.35 + .65 * abs(face));
c = mix(c, s, cover);
}
// The eclipse goes off as the drop floods.
float burst = sin(sat((t - .585) / .20) * PI);
c += mix(sun, vec3(1.), .4) * exp(-abs(length(p) - r0 * .56 * (1. + 5.5 * pow(flood, 1.5))) * mix(9., 3.5, flood)) * burst * .40 * fire * u_burst;
o = vec4(max(mix(c, Next(p), ss(.92, 1., t)), vec3(0.)), 1.);
}`;

export default define({
  id: "liquid-eclipse",
  name: "Liquid Eclipse",
  line: "A drop of glass where the sun and the moon meet, then it floods.",
  seconds: 2.76,
  // the last thing to move is gone by here
  ends: 0.92,
  moments: [[0, "The sun drops in"], [0.38, "The moon joins"], [0.6, "Eclipse"], [0.72, "It floods"]],
  controls: {
    big: { group: "Drop", label: "Size", hint: "How big the drop of glass is.", at: 0.43, ends: ["Small", "Big"], min: 0.5, max: 1.6, step: 0.05, value: 1 },
    wobble: { group: "Drop", label: "Wobble", hint: "How much the drop trembles.", at: 0.3, ends: ["Still", "Like jelly"], min: 0, max: 2.5, step: 0.05, value: 1 },
    bend: { group: "Drop", label: "Bends the page", hint: "How strongly the glass bends what is behind it.", at: 0.84, ends: ["A little", "Strongly"], min: 0.2, max: 2, step: 0.05, value: 1 },
    split: { group: "Drop", label: "Colour split", hint: "The rainbow at the edge of the glass.", at: 0.84, near: 2.4, eye: [0.24, 0.5], ends: ["None", "Rainbow"], min: 0, max: 5, step: 0.05, value: 1 },
    shine: { group: "Drop", label: "Shine", hint: "The window and the bright edge on the glass.", at: 0.4, near: 2.6, eye: [0.5, 0.45], ends: ["Dull", "Polished"], min: 0, max: 2, step: 0.05, value: 1 },
    dusk: { group: "Drop", label: "Dark inside", hint: "How dark it is inside the drop, behind the sun and the moon.", at: 0.28, near: 2.2, eye: [0.7, 0.3], ends: ["Clear glass", "Night"], min: 0, max: 1.05, step: 0.05, value: 1 },
    shade: { group: "Drop", label: "Shadow", hint: "The shadow the drop throws on your page.", at: 0.4, near: 2, eye: [0.5, 0.5], ends: ["None", "Dark"], min: 0, max: 2, step: 0.05, value: 1 },
    sun: { group: "Sun and moon", label: "Sun colour", hint: "The colour of the sun and its light.", at: 0.4, near: 2, eye: [0.5, 0.48], type: "color", value: "#ff9a3c" },
    boil: { group: "Sun and moon", label: "Boiling sun", hint: "How rough the surface of the sun looks.", at: 0.4, near: 4, eye: [0.52, 0.45], ends: ["Smooth", "Boiling"], min: 0, max: 2.5, step: 0.05, value: 1 },
    moon: { group: "Sun and moon", label: "Moon colour", hint: "The colour of the moon.", at: 0.48, near: 3, eye: [0.4, 0.5], type: "color", value: "#ffffff" },
    corona: { group: "Eclipse", label: "Corona", hint: "How bright the light around the moon is.", at: 0.64, near: 2, eye: [0.5, 0.5], ends: ["None", "Blazing"], min: 0, max: 2, step: 0.05, value: 1 },
    rays: { group: "Eclipse", label: "Rays", hint: "The uneven streaks in that light.", at: 0.64, near: 2.6, eye: [0.5, 0.5], needs: { corona: 0.05 }, ends: ["None", "Long"], min: 0, max: 2.5, step: 0.05, value: 1 },
    bead: { group: "Eclipse", label: "Diamond ring", hint: "The last point of sun that flares at the edge of the moon.", at: 0.56, near: 2.8, eye: [0.47, 0.5], needs: { corona: 0.05 }, ends: ["None", "Brilliant"], min: 0, max: 4, step: 0.05, value: 1 },
    burst: { group: "Eclipse", label: "Burst", hint: "The light that runs out as the drop floods your page.", at: 0.76, needs: { corona: 0.05 }, ends: ["None", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => ({ paint: painted(gl, F) }),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools.paint({ ...base, u_sun: hex(opts.sun), u_big: opts.big, u_bend: opts.bend, u_split: opts.split, u_wobble: opts.wobble, u_corona: opts.corona, u_moon: hex(opts.moon), u_rays: opts.rays, u_bead: opts.bead, u_boil: opts.boil, u_burst: opts.burst, u_dusk: opts.dusk, u_shine: opts.shine, u_shade: opts.shade });
    full.draw();
    return { bloom: 0.7 };
  },
});
