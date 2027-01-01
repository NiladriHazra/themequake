import { aside, hex, painted, solid, sat } from "../core/gl.js";
import { define } from "../core/show.js";

// the sheet lies with its nose along +x. each fold turns everything past a crease about that crease, and bends it a little on the way, the way paper does
const PAPER = `layout(location=0) in vec2 a_p; layout(location=1) in vec4 a_f;
uniform vec2 u_half,u_mid; uniform vec4 u_turn,u_bend; uniform float u_keel,u_tall,u_cast,u_drop,u_swap; uniform vec3 u_pa,u_pb,u_pc; uniform vec3 u_at; out vec2 v_p; out vec3 v_n; out float v_up;
void fold(inout vec3 p,inout vec3 n,vec2 c,vec2 m,float a,float b){ vec2 r=vec2(m.y,-m.x); vec2 q=p.xy-c; float d=dot(q,m),l=dot(q,r),h=p.z,e=a+b*max(d,0.); vec2 w=abs(b)<1e-6||d<=0.?d*vec2(cos(a),sin(a)):vec2(sin(e)-sin(a),cos(a)-cos(e))/b; float s=sin(e),k=cos(e); w+=h*vec2(-s,k); p=vec3(c+r*l+m*w.x,w.y); float x=dot(n.xy,m),y=dot(n.xy,r); n=vec3(r*y+m*(x*k-n.z*s),x*s+n.z*k); }
void main(){ vec3 p=vec3(a_p,0.),n=vec3(0.,0.,1.); vec2 nose=vec2(u_half.x,0.); float s=a_f.w;
  if(a_f.x>.5) fold(p,n,nose,normalize(vec2(1.,s)),u_turn.x,u_bend.x);
  if(a_f.y>.5) fold(p,n,nose,vec2(.38268,.92388*s),u_turn.y,u_bend.y);
  vec3 top=vec3(0.,0.,1.);
  if(a_f.z>.5) fold(p,n,vec2(0.,s*u_keel),vec2(0.,s),-u_turn.w,-u_bend.w);
  fold(p,n,vec2(0.),vec2(0.,s),u_turn.z,0.); p.z-=u_keel*sin(u_turn.z);
  float g=a_f.z>.5?u_turn.z-u_turn.w:u_turn.z; top=vec3(0.,-s*sin(g),cos(g));
  mat3 pose=mat3(u_pa,u_pb,u_pc); p=pose*p+u_at; n=pose*n; top=pose*top; v_n=vec3(u_tall>.5?vec2(n.y,-n.x):n.xy,n.z); v_p=u_mid+(u_tall>.5?vec2(a_p.y,-a_p.x):a_p); vec3 P=vec3(u_mid+(u_tall>.5?vec2(p.y,-p.x):p.xy),p.z); v_up=P.z;
  if(u_cast>.5){ P=vec3(P.xy+vec2(.30,.46)*P.z*u_drop,0.); place(P); return; }
  place(P); float lay=a_f.y>.5?(a_f.x>.5?2.:3.):a_f.x>.5?1.:0.; lay*=sat(u_turn.x); gl_Position.z-=lay*sign(top.z)*.00035*gl_Position.w; }`;
const SHEET = `in vec2 v_p; in vec3 v_n; in float v_up; uniform float u_cast,u_live,u_grain,u_dark,u_relief,u_thin; uniform vec3 u_back;
void main(){ if(u_cast>.5){ o=vec4(1.,clamp(v_up/u_size.y,0.,1.),0.,1.); return; } vec3 n=normalize(v_n); bool front=n.z>0.; vec3 N=front?n:-n; 
  vec3 L=normalize(vec3(-.48,-.62,.72)); float flat1=dot(vec3(0.,0.,1.),L); float di=max(dot(N,L),0.)/flat1; float li=.56+.44*di; li=li>1.?1.+(li-1.)*.25:li; 
  if(!front) li=mix(li,1.,.42); vec3 a=was(v_p); vec3 bg=textureLod(u_old,vec2(.006,.5),3.).rgb; float fib=(vn(v_p*vec2(.9,.23))+vn(v_p*vec2(.21,1.1))-1.)*.5; vec3 b=mix(bg,u_back,u_dark>.5?.72:.84); b=mix(b,textureLod(u_old,v_p/u_size,1.5).rgb,u_thin); b*=1.+.07*fib*u_grain; 
  b*=1.+.10*u_live*(1.-step(.5,u_dark)); vec3 c=front?a*(1.+.035*fib*u_grain*u_live):b; vec3 H=normalize(L+vec3(0.,0.,1.)); float sh=pow(max(dot(N,H),0.),38.)*.03; c=c*mix(1.,li,u_live*u_relief)+sh*u_live*(1.-pow(H.z,38.)); 
  // light comes through a single sheet when it stands up
  c+=b*.10*u_live*pow(1.-abs(n.z),2.); o=vec4(c,1.); }`;
const UNDER = `uniform sampler2D u_shade; uniform float u_soft,u_live,u_depth;
void main(){ vec2 p=start(); vec3 c=Next(p); vec2 uv=vec2(v_uv.x,1.-v_uv.y); float s=0.,w=0.; float r=u_soft; for(int i=0;i<28;i++){ float n=float(i); float a=n*2.39996+hash(v_uv*u_size)*.9,q=sqrt((n+.5)/28.); vec2 o1=vec2(cos(a),sin(a))*q*r/u_size; float g=1.-.5*q; s+=texture(u_shade,uv+o1).r*g; w+=g; } s/=w; o=vec4(c*(1.-.46*u_depth*s*u_live),1.); }`;

const ease = (a, b, t) => {
  const k = sat((t - a) / (b - a));
  return k * k * k * (k * (k * 6 - 15) + 10);
};
// a fold goes over, then is pressed down
const crease = (a, b, t) => {
  const k = sat((t - a) / (b - a));
  return 1 - (1 - k) ** 3 * (1 + 3 * k);
};
const mul = (a, b) => [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]));
const rx = (a) => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
const ry = (a) => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const rz = (a) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

/** Cuts a sheet along its creases. Every corner knows where it lies now and where it started. */
function cut(A, B, keel) {
  let tris = [];
  const nx = 40;
  const ny = Math.max(6, Math.round((nx * B) / A / 2) * 2);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const [x0, x1] = [i, i + 1].map((v) => -A + (2 * A * v) / nx);
      const [y0, y1] = [j, j + 1].map((v) => -B + (2 * B * v) / ny);
      const s = (y0 + y1) / 2 > 0 ? 1 : -1;
      const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => ({ u: [x, y], p: [x, y] }));
      tris.push({ v: [q[0], q[1], q[2]], f: [0, 0, 0, s] }, { v: [q[0], q[2], q[3]], f: [0, 0, 0, s] });
    }
  const split = (side, c, m, slot, flat) => {
    const out = [];
    for (const { v, f } of tris) {
      if (f[3] !== side) {
        out.push({ v, f });
        continue;
      }
      const d = v.map(({ p }) => (p[0] - c[0]) * m[0] + (p[1] - c[1]) * m[1]);
      for (const sign of [1, -1]) {
        const poly = [];
        v.forEach((a, i) => {
          const b = v[(i + 1) % 3];
          const [da, db] = [d[i] * sign, d[(i + 1) % 3] * sign];
          if (da >= 0) poly.push(a);
          if (da * db < 0) {
            const k = da / (da - db);
            const at = (g) => [0, 1].map((n) => a[g][n] + (b[g][n] - a[g][n]) * k);
            poly.push({ u: at("u"), p: at("p") });
          }
        });
        if (poly.length < 3) continue;
        const moved = sign > 0;
        const g = [...f];
        if (moved) g[slot] = 1;
        const pts = moved && flat ? poly.map(({ u, p }) => {
          const k = 2 * ((p[0] - c[0]) * m[0] + (p[1] - c[1]) * m[1]);
          return { u, p: [p[0] - m[0] * k, p[1] - m[1] * k] };
        }) : poly;
        for (let i = 1; i + 1 < pts.length; i++) out.push({ v: [pts[0], pts[i], pts[i + 1]], f: g });
      }
    }
    tris = out;
  };
  for (const s of [1, -1]) {
    split(s, [A, 0], [Math.SQRT1_2, s * Math.SQRT1_2], 0, true);
    split(s, [A, 0], [0.38268, s * 0.92388], 1, true);
    split(s, [0, s * keel], [0, s], 2, false);
  }
  return new Float32Array(tris.flatMap(({ v, f }) => v.flatMap(({ u }) => [...u, ...f])));
}

export default define({
  id: "paper-plane",
  name: "Paper Plane",
  line: "The page folds itself into a paper plane, one crease at a time, and flies away.",
  seconds: 3.3,
  solid: true,
  moments: [[0, "Folds"], [0.34, "Opens its wings"], [0.6, "Flies away"]],
  controls: {
    paper: { group: "Paper", label: "Back of the paper", hint: "The colour of the side you see once it folds.", at: 0.3, type: "color", value: "#f2eee4" },
    grain: { group: "Paper", label: "Grain", hint: "How much you see the fibres of the paper.", at: 0.26, near: 3, ends: ["Smooth", "Rough"], min: 0, max: 6, step: 0.05, value: 1 },
    thin: { group: "Paper", label: "See-through", hint: "How much of your page shows through the back of the paper.", at: 0.25, ends: ["Thick", "Thin"], unit: "%", min: 0, max: 0.6, step: 0.01, value: 0.09 },
    relief: { group: "Paper", label: "Light and shade", hint: "How much each side darkens as it turns away from the light.", at: 0.42, ends: ["Even", "Strong"], min: 0, max: 1.6, step: 0.05, value: 1 },
    bend: { group: "Folding", label: "Bend", hint: "How much the paper curves as it goes over.", at: 0.08, ends: ["Stiff card", "Soft paper"], min: 0, max: 2, step: 0.05, value: 1 },
    size: { group: "Flight", label: "Plane size", hint: "How big the finished plane is.", at: 0.45, ends: ["Small", "Large"], min: 0.5, max: 1.5, step: 0.05, value: 1, unit: "×" },
    climb: { group: "Flight", label: "Climb", hint: "How steeply it leaves the page.", at: 0.76, ends: ["Straight out", "Steeply up"], min: 0, max: 2, step: 0.05, value: 1 },
    dip: { group: "Flight", label: "Dip", hint: "How far it drops before it rises.", at: 0.6, ends: ["No drop", "A deep swoop"], min: 0, max: 3, step: 0.05, value: 1 },
    sway: { group: "Flight", label: "Wobble", hint: "How much the wings rock.", at: 0.62, move: [0.4, 0.75], ends: ["Steady", "Rocking"], min: 0, max: 4, step: 0.1, value: 1 },
    bank: { group: "Flight", label: "Banks", hint: "How far it leans over as it flies off.", at: 0.77, ends: ["Level", "Leans over"], min: 0, max: 3, step: 0.05, value: 1 },
    depth: { group: "Shadow", label: "Darkness", hint: "How dark its shadow on the page is.", at: 0.58, near: 2.2, eye: [0.72, 0.74], ends: ["None", "Dark"], min: 0, max: 1.8, step: 0.05, value: 1 },
    soft: { group: "Shadow", label: "Softness", hint: "How blurred the shadow is.", at: 0.58, near: 2.2, eye: [0.72, 0.74], ends: ["Sharp", "Soft"], min: 0.15, max: 2, step: 0.05, value: 1 },
    high: { group: "Shadow", label: "Distance", hint: "How far the shadow falls from the paper.", at: 0.58, near: 2.2, eye: [0.72, 0.74], ends: ["Close", "Far away"], min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => ({ sheet: solid(gl, PAPER, SHEET), under: painted(gl, UNDER) }),
  scene({ k, gl, tools, full, mesh, w, h, opts }) {
    const tall = h > w;
    const [A, B] = tall ? [h / 2, w / 2] : [w / 2, h / 2];
    const keel = B * 0.27;
    const paper = mesh([2, 4]).fill(cut(A, B, keel));
    return (t, sec, base) => {
      const live = ease(0, 0.06, t);
      const [f1, f2, f3, f4] = [crease(0.02, 0.18, t), crease(0.13, 0.3, t), ease(0.24, 0.43, t), ease(0.3, 0.52, t)];
      const arc = (k) => Math.sin(Math.PI * k);
      // the body springs open a little once it is let go, and the wings sit in a shallow V
      const free = ease(0.44, 0.66, t);
      const turn = [f1 * 3.125, f2 * 3.115, f3 * 1.53 - 0.13 * free, f4 * 1.24 - 0.06 * free];
      const bend = [(1.1 * arc(f1) * opts.bend) / B, (1 * arc(f2) * opts.bend) / B, 0, (-0.5 * arc(f4) * opts.bend) / B];
      // it is turned side on while it is folded in half, so there is always a face to see, then glides off without stopping
      const side = ease(0.2, 0.42, t);
      const show = ease(0.34, 0.62, t);
      // it is already moving when the wings open, and from there it only gathers speed
      const go = sat((t - 0.28) / 0.82);
      const fly = go ** 1.75;
      const away = ease(0.55, 1, t);
      const small = 1 - (1 - 0.58 * opts.size) * ease(0.05, 0.42, t);
      const sway = Math.sin((t - 0.5) * 11) * 0.05 * show * opts.sway;
      const yaw = -0.1 * side - 0.1 * show + 0.1 * arc(ease(0.4, 0.85, t)) - 0.34 * away;
      const pitch = 0.34 * show + 0.1 * away;
      const roll = 1.06 * side - 0.02 * show - 0.3 * away * opts.bank + sway;
      const s = small * (1 + 0.12 * fly);
      const pose = mul(mul(rz(yaw), ry(pitch)), rx(roll)).map((v) => v * s);
      const at = [(tall ? 2.4 : 2.1) * A * fly, 0.24 * opts.dip * B * arc(ease(0.3, 0.98, t)) - 0.95 * opts.climb * B * fly, h * 0.18 * side];
      const u = { ...base, u_half: [A, B], u_mid: [w / 2, h / 2], u_turn: turn, u_bend: bend, u_keel: keel, u_tall: tall ? 1 : 0, u_pa: pose.slice(0, 3), u_pb: pose.slice(3, 6), u_pc: pose.slice(6), u_at: at, u_back: hex(opts.paper), u_grain: opts.grain, u_live: live, u_drop: opts.high, u_relief: opts.relief, u_thin: opts.thin };
      const shade = aside(k, 2, () => {
        tools.sheet({ ...u, u_cast: 1 });
        paper.draw();
      });
      gl.disable(gl.DEPTH_TEST);
      tools.under({ ...base, u_shade: shade, u_soft: h * (0.012 + 0.05 * live + 0.03 * side) * opts.soft, u_live: live, u_depth: opts.depth });
      full.draw();
      gl.enable(gl.DEPTH_TEST);
      if (t < 0.985) {
        tools.sheet({ ...u, u_cast: 0 });
        paper.draw();
      }
    };
  },
});
