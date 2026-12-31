import { hex, mix, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { wash } from "../core/trail.js";

const N = 7;
// every landing is a drop into still water. night opens there and the rings run on across the page
const back = `uniform float u_land[${N * 3}],u_ring,u_open; uniform vec3 u_glow;
void main(){ vec2 p=v_uv*u_size; float H=u_size.y,s=1e3,hi=0.; vec2 push=vec2(0.);
  for(int i=0;i<${N};i++){ vec3 l=vec3(u_land[i*3],u_land[i*3+1],u_land[i*3+2]); float k=u_t-l.z; if(k<0.) continue; vec2 d=(p-l.xy)*vec2(1.,1.25); float r=length(d)/H,R=(.62*pow(k,.6)+1.5*k*k+2.6*ss(.12,.62,k)*k)*u_open; s=smin(s,r-R,.11);
    float w=(r-k*2.1-.02)*16.; float g=sin(w*1.35)*exp(-w*w*.12)*exp(-k*4.2)*ss(0.,.03,k); push+=d/max(length(d),1.)*g; hi+=g; }
  s+=(vn(p/H*9.+u_sec*.6)-.5)*.014; float e=-s; vec2 n=vec2(dFdx(s),dFdy(s)); n/=max(length(n),1e-5); float lip=exp(-abs(e)*58.); vec2 q=p+push*20.*u_unit*u_ring+n*lip*16.*u_unit;
  float px=1.2/H; float on=ss(-px,px,e); vec3 a=was(q)*(1.-.4*exp(-max(-e,0.)*34.)*step(e,0.)*exp(-max(-e,0.)*4.)); vec3 c=mix(a,next(q),on); 
  c+=u_glow*exp(-abs(e-.006)*190.)*.85+u_glow*exp(-max(e,0.)*20.)*on*.14; c+=vec3(max(hi,0.))*.07*u_ring; o=vec4(c,1.); }`;

export default define({
  id: "moonhop",
  name: "Moonhop",
  line: "A rabbit crosses on your own words. Night opens under every landing.",
  cast: ["rabbit"],
  seconds: 2.9,
  ends: 0.97,
  controls: {
    glow: { label: "Moonlight", type: "color", value: "#bcd0ff" },
    size: { label: "Rabbit", min: 0.5, max: 2, step: 0.05, value: 1 },
    hops: { label: "Hops", min: 2, max: 6, step: 1, value: 4 },
    high: { label: "Height", min: 0.3, max: 2, step: 0.05, value: 1 },
    ripple: { label: "Ripple", min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: wash(gl, back), rabbit: actor(gl, "rabbit", { fur: { long: 0.045, strands: 110, shells: 22, comb: [0, -0.5, -0.6] }, sheen: 0.6 }) }),
  scene({ tools, full, words, w, h, opts }) {
    const n = Math.round(opts.hops);
    const size = Math.min(h * 0.2, w * 0.2) * opts.size;
        // it lands on what is really there: the top of a word, a picture, a button
    const stops = [];
    for (let i = 0; i < n; i++) {
      const x = w * mix(0.14, 0.86, n > 1 ? i / (n - 1) : 0.5);
      const want = h * (0.6 + (i % 2 ? -0.13 : 0.1));
      let best = null, cost = 1e9;
      for (const b of words) {
        const top = b.y - b.hy, near = Math.max(0, Math.abs(b.x - x) - b.hx);
        if (top < h * 0.3 || top > h * 0.9 || near > w * 0.09) continue;
        const c = near * 1.5 + Math.abs(top - want) + (b.ink && b.size < 20 ? 60 : 0);
        if (c < cost) (cost = c), (best = [sat(x, b.x - b.hx, b.x + b.hx), top]);
      }
      stops.push(best || [x, want]);
    }
    const FIRST = 0.13, LAST = 0.66;
    const when = (i) => mix(FIRST, LAST, i / Math.max(1, n - 1));
    const all = [[-size * 2, h * 0.62], ...stops, [w + size * 2.4, h * 0.4]];
    const land = new Float32Array(N * 3).fill(9);
    stops.forEach((s, i) => land.set([s[0], s[1], when(i)], i * 3));
    return (t, sec, base) => {
      tools.back({ ...base, u_land: land, u_ring: opts.ripple, u_open: 1, u_glow: hex(opts.glow) });
      full.draw();
      const step = (LAST - FIRST) / Math.max(1, n - 1) || 0.2;
      const f = (t - FIRST) / step + 1;
      const i = Math.floor(f);
      if (i < 0 || i > n) return { bloom: 0.35 };
      const raw = f - i;
      // a moment on the ground to gather itself, then away
      const GROUND = i === 0 ? 0 : 0.26;
      const k = sat((raw - GROUND) / (1 - GROUND));
      const crouch = i === 0 ? 0 : Math.sin(sat(raw / GROUND) * Math.PI);
      const [a, b] = [all[i], all[i + 1]];
      const lift = (0.16 * h + 0.35 * Math.max(0, a[1] - b[1]) + 0.06 * Math.abs(b[0] - a[0])) * opts.high;
      const x = mix(a[0], b[0], k);
      const y = mix(a[1], b[1], k) - 4 * k * (1 - k) * lift;
      const slope = Math.atan2(b[1] - a[1] - 4 * (1 - 2 * k) * lift, b[0] - a[0]);
      const air = Math.sin(k * Math.PI);
      const go = k > 0 && k < 1 ? ss(0, 0.16, k) * (1 - ss(0.86, 1, k)) : 0;
      // on the ground the back feet come through and load up, in the air it is stretched, then reaches
      const hop = i === 0 ? mix(0.3, 0.8, k) : raw < GROUND ? mix(0.8, 1.16, raw / GROUND) : mix(0.16, 0.8, k);
      const nose = Math.sin(sec * 34) * 0.05, ears = go * 0.35 - 0.12 * crouch;
      tools.rabbit(base, { x, y: y - size * (0.76 - 0.07 * crouch), z: 0.12 + 0.3 * air, size, yaw: 1.5 - 0.3 * crouch, pitch: 0.1, roll: -slope * 0.55 * go, clip: ["hop", hop % 1], bend: { Ear_R_023: [[1, 0, 0], -ears], Ear_L_028: [[1, 0, 0], -ears * 0.8], Nose_M: [[1, 0, 0], nose] }, shadow: 0.9 });
      return { bloom: 0.35 };
    };
  },
});
