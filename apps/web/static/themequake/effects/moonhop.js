import { HEAD, blend, hex, mix, program, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { SPARKS, seeds, wash } from "../core/trail.js";
import { look } from "../models/rabbit.js";

const N = 7;
// every landing leaves a puddle of night with a bright moon edge. the last one is a dive, and that one floods
const back = `uniform float u_land[${N * 3}],u_ring,u_far,u_last,u_pool; uniform vec3 u_glow,u_dive;
void main(){ vec2 p=v_uv*u_size; float H=u_size.y,s=1e3,hi=0.,fade=1.-ss(.80,.97,u_t); vec2 push=vec2(0.);
  for(int i=0;i<${N + 1};i++){ vec3 l=i==${N}?u_dive:vec3(u_land[i*3],u_land[i*3+1],u_land[i*3+2]); float k=u_t-l.z; if(k<0.) continue; bool big=i==${N}; vec2 d=(p-l.xy)*vec2(1.,big?1.:1.35); float r=length(d)/H,R;
    if(big){ float q=sat(k/(u_last-u_dive.z)); R=u_pool*1.9*ss(-.004,.022,k)+u_far/H*1.2*q*q*(1.6-.6*q); } else R=u_pool*ss(0.,.045,k)*(1.+.34*exp(-k*26.)*sin(k*95.));
    s=smin(s,r-R,big?.10:.05); float w=(r-k*(big?2.4:1.7)-.02)*(big?13.:20.); float g=sin(w*1.35)*exp(-w*w*.12)*exp(-k*(big?3.2:7.))*ss(0.,.03,k)*(big?1.5:.8); push+=d/max(length(d),1.)*g; hi+=g; }
  push*=fade; hi*=fade; s+=(vn(p/H*7.+u_sec*.5)-.5)*.010*fade; float e=-s; vec2 n=vec2(dFdx(s),dFdy(s)); n/=max(length(n),1e-5); float lip=exp(-abs(e)*58.)*fade; vec2 q=p+push*17.*u_unit*u_ring+n*lip*13.*u_unit;
  float px=1.2/H,on=ss(-px,px,e); vec3 a=was(q)*(1.-.34*exp(-max(-e,0.)*30.)*step(e,0.)); vec3 c=mix(a,next(q),on);
  // one side of the rim catches the light, the way a crescent does
  float side=sat(.55-.65*dot(n,normalize(vec2(.5,-.8)))); c+=u_glow*(exp(-abs(e-.007)*mix(260.,120.,side))*mix(.25,1.25,side)+exp(-max(e,0.)*16.)*on*.16*side)*fade; c+=vec3(max(hi,0.))*.08*u_ring; o=vec4(c,1.); }`;
// what the dive throws up: drops of the other page's colour with a moonlit edge
const drop = `in vec2 v_c; in float v_heat; flat in vec4 v_r; out vec4 o; uniform vec3 u_glow,u_ground; void main(){ float d=length(v_c); if(d>1.) discard; float a=ss(1.,.8,d)*ss(0.,.2,v_heat); vec3 c=mix(u_ground+.06*u_glow,u_glow*1.3,ss(.55,.95,d)*sat(.4-v_c.y)+ss(.34,.2,length(v_c-vec2(-.2,-.35)))); o=vec4(c*a,a); }`;

export default define({
  id: "moonhop",
  name: "Moonhop",
  line: "A rabbit bounds across your words and dives nose first into the night. The splash takes the page.",
  cast: ["rabbit"],
  seconds: 3.1,
  beats: [[0, 0.02], [0.72, 0.68], [1, 0.97]],
  controls: {
    glow: { label: "Moonlight", type: "color", value: "#ffe9a8" },
    size: { label: "Rabbit", min: 0.5, max: 2, step: 0.05, value: 1 },
    hops: { label: "Hops", min: 2, max: 6, step: 1, value: 3 },
    high: { label: "Height", min: 0.3, max: 2, step: 0.05, value: 1 },
    ripple: { label: "Ripple", min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: wash(gl, back), drop: program(gl, HEAD + SPARKS, HEAD + drop), rabbit: actor(gl, "rabbit", look) }),
  scene({ gl, tools, full, mesh, words, w, h, opts }) {
    const n = Math.round(opts.hops);
    const size = Math.min(h * 0.2, w * 0.2) * opts.size;
    const drops = mesh([4], { each: true }).fill(seeds(64, 21));
    // it lands on what is really there: the top of a word, a picture, a button
    const stops = [];
    for (let i = 0; i < n; i++) {
      const x = w * mix(0.15, 0.58, n > 1 ? i / (n - 1) : 0.5);
      const want = h * (0.62 + (i % 2 ? -0.16 : 0.04));
      let best = null, cost = 1e9;
      for (const b of words) {
        const top = b.y - b.hy, near = Math.max(0, Math.abs(b.x - x) - b.hx);
        if (top < h * 0.3 || top > h * 0.86 || near > w * 0.07) continue;
        const c = near * 1.5 + Math.abs(top - want) + (b.ink && b.size < 20 ? 60 : 0);
        if (c < cost) (cost = c), (best = [sat(x, b.x - b.hx, b.x + b.hx), top]);
      }
      stops.push(best || [x, want]);
    }
    const FIRST = 0.14, LAST = 0.44, DIVE = 0.64, WET = DIVE - 0.012, SPLASH = DIVE + 0.022;
    const dive = [w * 0.79, h * 0.6];
    const when = [0, ...stops.map((_, i) => mix(FIRST, LAST, i / Math.max(1, n - 1))), DIVE];
    const all = [[-size * 1.6, h * 0.6], ...stops, dive];
    const land = new Float32Array(N * 3).fill(9);
    stops.forEach((s, i) => land.set([s[0], s[1], when[i + 1]], i * 3));
    const far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - dive[0], y - dive[1])));
    // how wide the last hole is, the same sum the shader does
    const pool = ((size * 0.42) / h) * 1.05;
    const hole = (k) => {
      const q = sat(k / (0.96 - WET));
      return h * pool * 1.9 * ss(-0.004, 0.022, k) + far * 1.2 * q * q * (1.6 - 0.6 * q);
    };
    return (t, sec, base) => {
      const glow = hex(opts.glow);
      tools.back({ ...base, u_land: land, u_dive: [...dive, WET], u_last: 0.96, u_far: far, u_pool: pool, u_ring: opts.ripple, u_glow: glow });
      full.draw();
      // it goes up once the shoulders are in, behind the back legs
      if (t > SPLASH) {
        blend(gl, "over");
        for (const [push, speed, big] of [[[0, -1.5], 0.55, 11], [[0, -0.8], 0.95, 6]]) {
          tools.drop({ ...base, u_at: dive, u_k: (t - SPLASH) * 3.1, u_throw: speed, u_fall: 3.4, u_big: big, u_life: 0.9, u_push: push, u_glow: glow });
          drops.draw();
        }
        blend(gl, "off");
      }
      let i = 0;
      while (i < n && t >= when[i + 1]) i++;
      const last = i === n, raw = (t - when[i]) / (when[i + 1] - when[i]);
      if (raw > 1.6) return { bloom: 0.3 };
      // it sinks and gathers itself, then goes off like a spring. the dive keeps going, under the line
      const GROUND = i === 0 ? 0 : last ? 0.3 : 0.34;
      const load = i === 0 ? 0 : Math.sin(sat(raw / GROUND) * Math.PI) ** 2, k = Math.max(0, last ? (raw - GROUND) / (1 - GROUND) : sat((raw - GROUND) / (1 - GROUND)));
      const [a, b] = [all[i], last ? [dive[0] - size * 0.32, dive[1] - size * 0.82] : all[i + 1]];
      const lift = (last ? 0.3 * h : 0.13 * h + 0.3 * Math.max(0, a[1] - b[1]) + 0.05 * Math.abs(b[0] - a[0])) * opts.high;
      const feet = size * 0.76 * (last ? 1 - ss(0, 0.6, k) : 1);
      const x = mix(a[0], b[0], k), y = mix(a[1], b[1], k) - 4 * k * (1 - k) * lift;
      const slope = Math.atan2(b[1] - a[1] - 4 * (1 - 2 * k) * lift, b[0] - a[0]);
      const go = k > 0 ? ss(0, 0.16, k) * (last ? 1 : 1 - ss(0.8, 1, k)) : 0;
      // hind legs shove, body gathers over the top, front feet reach for the ground
      const step = k > 0 ? (last ? mix(0.2, 0.36, ss(0, 0.2, k)) + 0.26 * ss(0.15, 0.45, k) * (1 - ss(0.55, 0.9, k)) : mix(0.2, 0.92, k * (1.25 - 0.25 * k))) : mix(0.92, 1.2, ss(0, 1, raw / (GROUND || 1)));
      const ears = mix(0.1 + 0.35 * load, 0.1 + 0.75 * ss(0, 0.25, k) - 0.75 * ss(0.5, 0.98, k) * (last ? 0 : 1), k > 0 ? 1 : 0), nose = Math.sin(sec * 34) * 0.06;
      const arms = last ? 0.9 * ss(0.5, 0.95, k) : 0;
      tools.rabbit(base, {
        x, y: y - feet + size * 0.07 * load, z: 0.12 + 0.2 * Math.sin(sat(k) * Math.PI), size,
        yaw: 1.28 - 0.2 * load, pitch: 0.08, roll: -slope * (last ? mix(0.55, 1, ss(0.3, 0.8, k)) : 0.6) * go,
        clip: ["hop", step % 1],
        bend: { Ear_R_023: [[1, 0, 0], -ears], Ear_L_028: [[1, 0, 0], -ears * 0.85], Nose_M: [[1, 0, 0], nose], Spine1_M: [[1, 0, 0], 0.12 * load], frontHip_R: [[1, 0, 0], -arms], frontHip_L: [[1, 0, 0], -arms * 0.9], backHip_R: [[1, 0, 0], arms * 0.5], backHip_L: [[1, 0, 0], arms * 0.4] },
        sink: last && t > WET ? [...dive, hole(t - WET), size * 0.85] : undefined, shadow: 0.9 * (last ? 1 - ss(0.85, 1.1, k) : 1),
      });
      return { bloom: 0.3 };
    };
  },
});
