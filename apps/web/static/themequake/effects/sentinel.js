import { blend, hex, mix, quad, rng, sat, solid, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { ease, inout, knock, quake } from "../core/trail.js";
import shield from "../models/shield.js";

// it flies until HOME, then hangs in the middle of the page, and at CLANG the page lets go
const N = 7, HOME = 0.47, CLANG = 0.55, STOP = 0.01;
// the new page is there at once, at full strength. only a ring of light runs over it
const back = `uniform float u_k,u_ringing; uniform vec2 u_mid; uniform vec3 u_spark; void main(){ vec2 p=v_uv*u_size,d=p-u_mid; float r=length(d)/u_size.y,R=u_k*2.6,e=(r-R)*9.,g=exp(-e*e)*exp(-u_k*4.)*step(.0001,u_k); vec3 c=next(p+normalize(d+1e-3)*g*26.*u_ringing*u_unit); o=vec4(c+u_spark*g*.5*u_ringing,1.); }`;
const V = `layout(location=0) in vec2 a_p; layout(location=1) in vec4 a_m; layout(location=2) in vec2 a_e; uniform float u_k,u_cast,u_push,u_turn,u_slab,u_fall; uniform vec2 u_mid; out vec2 v_p; out vec3 v_n,v_w; out vec2 v_e; out float v_q;
void main(){ vec2 d=a_m.xy-u_mid; float H=u_size.y,R=length(d)/H; float q=max(u_k-.10*a_m.z-.05*R,0.); vec2 dir=d/max(length(d),1.); 
  vec3 ax=normalize(vec3(-dir.y,dir.x,(a_m.w-.5)*.9)); mat3 M=spin(ax,q*(1.2+2.4*a_m.w)*u_turn); vec3 at=vec3(a_m.xy+dir*q*(.16+.22*a_m.z)*H*u_push+vec2(0.,2.3*u_fall*q*q*H),q*(.18+.35*a_m.w)*H*u_push);
  vec3 w=at+M*vec3(a_p-a_m.xy,-a_e.x*.024*u_slab*H*ss(0.,.03,q)); v_n=M*vec3(0,0,1); v_p=a_p; v_w=w; v_e=a_e; v_q=q; if(u_cast>.5) w=vec3(w.xy+vec2(.16,.4)*w.z+vec2(1.,3.)*u_unit*step(.0001,q),0.); gl_Position=cam(w); }`;
const F = `in vec2 v_p; in vec3 v_n,v_w; in vec2 v_e; in float v_q; uniform float u_cast,u_polish,u_glow,u_dusk; uniform float u_cut[${(N + 1) * 3}]; uniform vec3 u_spark; uniform vec2 u_mid,u_ring;
void main(){ if(v_q<.004&&v_e.x+v_e.y>0.) discard; if(u_cast>.5){ o=vec4(0.,0.,0.,.34*u_dusk); return; } vec3 V=normalize(vec3(u_size*.5,u_size.y*1.5)-v_w),n=normalize(v_n); if(v_e.y>.5) n=normalize(cross(dFdx(v_w),dFdy(v_w))); bool bk=dot(n,V)<0.; if(bk) n=-n; float on=ss(0.,.05,v_q); vec3 c=was(v_p); bool wall=v_e.y>.5; if(v_e.x>.99&&!wall) c=mix(c,vec3(.50,.53,.58),.75); if(wall){ float h=v_e.x; c=mix(c,vec3(.74,.79,.86),.72)*(.72+.35*ss(.0,.25,h)*ss(1.,.7,h)); } vec3 l=normalize(vec3(-.4,-.6,.75)),r=reflect(-V,n); c*=mix(1.,.45+.72*max(dot(n,l),0.),on); // a room in the polish: a wide window, a strip, and a bright line where the slab was cut
  float win=ss(.10,.30,r.x*.5-r.y*.75)*ss(.62,.42,r.x*.5-r.y*.75)+.6*ss(.05,.0,abs(r.x*.8+r.y*.3+.42)); c+=on*u_polish*((pow(max(dot(r,l),0.),22.)*.5+.03)+win*(wall?.55:.20)*(.35+.65*(1.-abs(dot(n,V))))); if(wall) c+=on*(ss(.10,.0,v_e.x)*.55+ss(.90,1.,v_e.x)*.25);
  // a cut is white hot where it was just made, then a thin dark line
  float hot=0.,ln=0.; for(int i=0;i<${N};i++){ vec3 a=vec3(u_cut[i*3],u_cut[i*3+1],u_cut[i*3+2]),b=vec3(u_cut[i*3+3],u_cut[i*3+4],u_cut[i*3+5]); if(a.z>u_t) break; vec2 d=b.xy-a.xy; float m=sat((u_t-a.z-${STOP})/(b.z-a.z-${STOP})); float h=clamp(dot(v_p-a.xy,d)/dot(d,d),0.,m),D=length(v_p-a.xy-d*h)/u_unit,g=u_t-mix(a.z,b.z,h); hot+=(exp(-D*.75)*2.4+exp(-D*.09)*.35)*exp(-g*17.); ln=max(ln,ss(1.6,.5,D)*ss(0.,.02,g)); }
  // the last blow: three cracks run out from the middle before anything lets go
  { vec2 d=v_p-u_mid; float run=sat((u_t-u_ring.x)/(u_ring.y-u_ring.x)),r=length(d); for(int i=0;i<3;i++){ float a=i==0?.5:i==1?1.75:2.6; float D=abs(d.x*sin(a)-d.y*cos(a))/u_unit; float in_=ss(0.,-.03*u_size.y,r-run*length(u_size)*.62)*step(.0001,run),tip=exp(-pow((r-run*length(u_size)*.62)/(.05*u_size.y),2.)); ln=max(ln,ss(1.5,.4,D)*in_); hot+=step(.0001,run)*exp(-D*.8)*(tip*2.+.5*in_)*(1.-on); } }
  if(wall||v_e.x>.5){ ln=0.; hot=0.; } c=mix(c,c*.25,ln*.8); c+=mix(u_spark,vec3(1.),sat(hot*.4))*hot*u_glow; o=vec4(c,1.); }`;
const streak = `uniform vec2 u_a,u_b; uniform vec3 u_spark; uniform float u_r,u_dim; void main(){ vec2 p=v_uv*u_size,d=u_b-u_a; float h=sat(dot(p-u_a,d)/max(dot(d,d),1.)),D=length(p-u_a-d*h)/u_r; float a=exp(-D*D*3.)*h*h*u_dim; float ln=.7+.3*sin(D*34.); o=vec4(u_spark*a*.5*ln,a*.12); }`;

// cuts a polygon in two along a line
const split = (poly, a, b) => {
  const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const l = [], r = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], s = side(p), z = side(q);
    if (s >= 0) l.push(p);
    if (s <= 0) r.push(p);
    if (s * z < 0) { const k = s / (s - z), m = [mix(p[0], q[0], k), mix(p[1], q[1], k)]; l.push(m); r.push(m); }
  });
  return [l, r].filter((x) => x.length > 2);
};

export default define({
  id: "sentinel",
  name: "Sentinel",
  line: "A shield leaves your switch and cuts the page on every bounce. Then it stops, turns from sun to moon, and the page lets go in heavy pieces.",
  seconds: 3.3,
  ends: 0.99,
  solid: true,
  moments: [[0, "Cuts your page"], [0.47, "Turns to moon"], [0.57, "Breaks"]],
  controls: {
    size: { group: "Shield", label: "Size", hint: "How big the shield is.", at: 0.36, ends: ["Small", "Big"], min: 0.5, max: 1.8, step: 0.05, value: 1 },
    middle: { group: "Shield", label: "Size in the middle", hint: "How much it grows before the page breaks.", at: 0.52, ends: ["Stays small", "Huge"], min: 0.6, max: 1.6, step: 0.05, value: 1 },
    bounces: { group: "Shield", label: "Bounces", hint: "How many edges it hits, with a cut in your page each time.", at: 0.5, ends: ["1 bounce", "6 bounces"], min: 1, max: 6, step: 1, value: 3 },
    spin: { group: "Shield", label: "Spin", hint: "How fast it spins as it flies.", at: 0.3, move: [0.3, 0.46], near: 1.6, eye: [0.7, 0.6], ends: ["Still", "Fast"], min: 0, max: 3, step: 0.1, value: 1 },
    trail: { group: "Shield", label: "Trail of light", hint: "How long and bright the light behind it is.", at: 0.15, near: 1.5, eye: [0.36, 0.3], ends: ["None", "Long"], min: 0, max: 2.5, step: 0.05, value: 1 },
    sparks: { group: "Cuts", label: "Cut colour", hint: "The colour of the hot cut and the light behind the shield.", at: 0.44, near: 2.6, eye: [0.79, 0.29], type: "color", value: "#ffc46b" },
    glow: { group: "Cuts", label: "Hot cut", hint: "How bright a fresh cut glows.", at: 0.44, near: 2.6, eye: [0.79, 0.29], ends: ["Cold", "White hot"], min: 0, max: 3, step: 0.05, value: 1 },
    push: { group: "Break", label: "Blast", hint: "How far the pieces are thrown.", at: 0.66, ends: ["They drop", "Thrown wide"], min: 0.2, max: 2.5, step: 0.05, value: 1 },
    fall: { group: "Break", label: "Weight", hint: "How fast the pieces fall.", at: 0.7, ends: ["Light", "Heavy"], min: 0.5, max: 2, step: 0.05, value: 1 },
    tumble: { group: "Break", label: "Tumble", hint: "How much the pieces turn in the air.", at: 0.68, ends: ["Flat", "Spinning"], min: 0, max: 2.5, step: 0.05, value: 1 },
    thick: { group: "Break", label: "Thickness", hint: "How thick each piece of your page is.", at: 0.77, near: 1.6, eye: [0.5, 0.62], ends: ["Paper", "Stone"], min: 0.1, max: 3, step: 0.05, value: 1 },
    polish: { group: "Break", label: "Polish", hint: "How much light the pieces catch.", at: 0.6, near: 1.6, eye: [0.6, 0.35], ends: ["Dull", "Mirror"], min: 0, max: 2.5, step: 0.05, value: 1 },
    shadow: { group: "Break", label: "Shadows", hint: "The shadows the pieces throw on your new page.", at: 0.77, near: 1.6, eye: [0.46, 0.6], ends: ["None", "Dark"], min: 0, max: 2.5, step: 0.05, value: 1 },
    ring: { group: "Break", label: "Ring of light", hint: "The ring that runs over your new page as the shield strikes.", at: 0.65, ends: ["None", "Strong"], min: 0, max: 3, step: 0.05, value: 1 },
    shake: { group: "Break", label: "Shake", hint: "How hard your page shakes.", at: 0.57, move: [0.53, 0.68], ends: ["Still", "Hard"], min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: quad(gl, back), cut: solid(gl, V, F), streak: quad(gl, streak), shield: sculpt(gl, shield) }),
  scene({ gl, tools, full, mesh, w, h, ox, oy, opts }) {
    const n = Math.round(opts.bounces), r = rng(11), size = Math.min(h * 0.2, w * 0.22) * opts.size, mid = [w * 0.5, h * 0.48];
    // out of the switch, from edge to edge, and home to the middle
    const side = (p) => [sat(ox > w / 2 ? w - p[0] : p[0], size * 0.4, w - size * 0.4), sat(p[1], size * 0.4, h - size * 0.4)];
    const stops = [[ox, oy], ...[[w, h * 0.4], [w * 0.3, h], [w * 0.14, 0], [w, h * 0.84], [w * 0.6, 0], [0, h * 0.72]].slice(0, n).map(side), mid];
    let far = 0;
    // short ways take a little longer than they should, so that every one of them can be followed
    const L = stops.map((p, i) => (i ? (far += Math.hypot(p[0] - stops[i - 1][0], p[1] - stops[i - 1][1]) + w * 0.25) : 0));
    const time = L.map((v) => 0.03 + (v / far) * (HOME - 0.03));
    const cuts = new Float32Array((N + 1) * 3).fill(9);
    for (let i = 0; i <= N; i++) { const p = stops[Math.min(i, stops.length - 1)]; cuts.set([p[0], p[1], i < stops.length ? time[i] : 9 + i], i * 3); }
    let parts = [[[0, 0], [w, 0], [w, h], [0, h]]];
    for (let i = 1; i < stops.length; i++) parts = parts.flatMap((p) => split(p, stops[i - 1], stops[i]));
    // and the blow in the middle breaks what is left
    for (const a of [0.5, 1.75, 2.6]) parts = parts.flatMap((p) => split(p, mid, [mid[0] + Math.cos(a) * 99, mid[1] + Math.sin(a) * 99]));
    const data = [];
    for (const p of parts) {
      const m = [0, 1].map((q) => p.reduce((s, v) => s + v[q], 0) / p.length), a = r(), b = r();
      for (let i = 1; i < p.length - 1; i++) for (const back of [0, 1]) for (const v of [p[0], p[i], p[i + 1]]) data.push(...v, ...m, a, b, back, 0);
      // and the cut sides, so that every piece is a slab
      p.forEach((v, i) => { const q = p[(i + 1) % p.length]; for (const [c, deep] of [[v, 0], [q, 0], [q, 1], [v, 0], [q, 1], [v, 1]]) data.push(...c, ...m, a, b, deep, 1); });
    }
    const glass = mesh([2, 4, 2]).fill(new Float32Array(data));
    return (t, sec, base) => {
      const k = Math.max(0, (t - CLANG) * 2.35);
      const spark = hex(opts.sparks);
      const u = { ...base, u_k: k, u_mid: mid, u_cut: cuts, u_spark: spark, u_push: opts.push, u_ring: [HOME + 0.02, CLANG], u_turn: opts.tumble, u_slab: opts.thick, u_fall: opts.fall, u_polish: opts.polish, u_glow: opts.glow, u_dusk: opts.shadow, u_ringing: opts.ring, u_cast: 0 };
      gl.disable(gl.DEPTH_TEST);
      tools.back(u);
      full.draw();
      if (k > 0) {
        blend(gl, "over");
        tools.cut({ ...u, u_cast: 1 });
        glass.draw();
        blend(gl, "off");
      }
      gl.enable(gl.DEPTH_TEST);
      tools.cut(u);
      glass.draw();
      gl.disable(gl.DEPTH_TEST);
      let hit = 0;
      const spin = -t * 3.5 * 11 * opts.spin, moon = ss(HOME - 0.02, CLANG + 0.03, t);
      const put = { z: 0.35, j: [base.u_dark ? moon : 1 - moon], alpha: 1 };
      if (t < HOME) {
        let i = 1;
        while (i < stops.length - 1 && t > time[i]) i++;
        const f0 = sat((t - time[i - 1] - STOP) / (time[i] - time[i - 1] - STOP)), home = i === stops.length - 1;
        const f = home ? ease(f0) * 0.5 + f0 * 0.5 : f0;
        const [a, b] = [stops[i - 1], stops[i]];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = mix(a[0], b[0], f), y = mix(a[1], b[1], f);
        const back = Math.min(d * f, h * 0.8 * opts.trail);
        hit = i > 1 ? knock(t - time[i - 1], 330, 42) * 1.35 : 0;
        blend(gl, "add");
        tools.streak({ ...u, u_a: [x - ((b[0] - a[0]) / d) * back, y - ((b[1] - a[1]) / d) * back], u_b: [x, y], u_r: size * 0.8, u_dim: (home ? 1 - f0 : 1) * opts.trail });
        full.draw();
        // the light behind it on the last leg catches up with the corner, it does not just go out
        const gone = ease((t - time[i - 1]) / 0.035);
        if (i > 1 && gone < 1) {
          const c = stops[i - 2], D = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, rest = Math.min(D, h * 0.8 * opts.trail) * (1 - gone);
          tools.streak({ ...u, u_a: [a[0] - ((a[0] - c[0]) / D) * rest, a[1] - ((a[1] - c[1]) / D) * rest], u_b: a, u_r: size * 0.8, u_dim: (1 - gone) * opts.trail });
          full.draw();
        }
        // it leans into the way it goes, and swings over to the next way instead of snapping to it
        const way = (q) => [(stops[q][0] - stops[q - 1][0]), (stops[q][1] - stops[q - 1][1])].map((v, _, l) => v / (Math.hypot(...l) || 1));
        const old = way(Math.max(1, i - 1)), now = way(i), g = ss(0, 0.35, f0), flat = home ? 1 - inout(f0) : 1;
        tools.shield(base, { ...put, x, y, size: size * (1 - 0.14 * hit) * (i === 1 ? mix(0.25, 1, ss(0, 0.6, f0)) : 1) * (home ? mix(1, 1.45 * opts.middle, inout(f0)) : 1), yaw: mix(old[0], now[0], g) * 0.6 * flat, pitch: (0.38 + mix(old[1], now[1], g) * 0.3) * flat, roll: spin });
      } else {
        // hangs there, rings, and goes home into the switch
        const ring = k > 0 ? Math.exp(-k * 8) * Math.sin(k * 44) : 0, pull = ss(HOME, CLANG, t) * (1 - ss(CLANG, CLANG + 0.02, t)), q = inout((t - 0.66) / 0.18);
        if (q < 1) tools.shield(base, { ...put, x: mix(mid[0], ox, q), y: mix(mid[1], oy, q) - Math.sin(q * Math.PI) * h * 0.08, size: size * mix(1.45 * opts.middle * (1 + 0.16 * ring - 0.1 * pull), 0.05, q), yaw: ring * 0.35 + q * 0.4, pitch: -ring * 0.25, roll: -HOME * 3.5 * 11 * opts.spin - 1.28 * opts.spin * ease((t - HOME) / 0.1), alpha: 1 - ss(0.9, 1, q) });
      }
      gl.disable(gl.BLEND);
      const s = (hit * 0.006 + knock(k, 60, 9) * 0.015) * opts.shake;
      return { bloom: 0.5, shake: quake(sec, s), split: hit * 0.003 + knock(k, 60, 10) * 0.006 };
    };
  },
});
