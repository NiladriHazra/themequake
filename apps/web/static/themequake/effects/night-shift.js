import { blend, hex, quad, rng, solid } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { look as batLook } from "../models/bat.js";
import { define } from "../core/show.js";

const EDGE = `uniform float u_reach,u_ragged; float far(vec2 p){ return length(p-u_o)/u_reach+(fbm(p/u_size.y*4.5)-.5)*.30*u_ragged; } float front(float t){ return ss(.10,.70,t)*1.32-.16; }`;
const BACK = `${EDGE} void main(){ vec2 p=v_uv*u_size; float d=front(u_t)-far(p); float k=ss(-.004,.004,d); vec3 a=was(p),b=next(p); a*=1.-.45*ss(-.16,0.,d)*(1.-k); b*=1.-.55*exp(-max(d,0.)*9.)*(1.-ss(.8,1.,u_t)); o=vec4(mix(a,b,k),1.); }`;
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_s; layout(location=2) in vec3 a_m; ${EDGE}
uniform float u_big,u_flap,u_near; out vec2 v_q; out float v_a,v_z,v_f; flat out float v_id;
void main(){ vec2 home=a_s.xy; float i=a_s.z,sz=a_s.w; float t0,life; vec2 p; float z; vec2 dir=normalize(home-u_o+vec2(.01)); float a=0.;
  if(a_m.z<.5){ // the ones that peel off the page as night reaches them
    float need=far(home); float lo=.10,hi=.70; for(int j=0;j<9;j++){ float m=(lo+hi)*.5; if(front(m)<need-.03) lo=m; else hi=m; } t0=hi-.035; life=.20+.13*a_m.x; float k=(u_t-t0)/life; v_a=step(0.,k)*step(k,1.); vec2 side=vec2(-dir.y,dir.x)*(a_m.y-.5); p=home+(dir*.62*k*k+side*.7*k*k+vec2(0.,-.24*k*k))*u_size.y+side*sin(k*9.+i)*.04*u_size.y; z=u_size.y*(.02+.62*u_near*a_m.x*k*k); sz*=ss(0.,.16,k); a=atan(dir.y,dir.x)+PI*.5; a=sin(a)*.55+(a_m.y-.5)*.8+.25*sin(u_sec*5.+i); }
  else { // and the ones that come straight at you
    t0=.03+a_m.x*.50; life=.24+.10*a_m.y; float k=(u_t-t0)/life; v_a=step(0.,k)*step(k,1.); vec2 to=home; p=mix(u_o,to,pow(sat(k),1.5)); p+=vec2(sin(k*8.+i),cos(k*6.+i))*.03*u_size.y; z=u_size.y*1.5*(.02+.80*u_near*k*k); sz*=.35+.65*k; a=.4*sin(i*3.+u_sec*3.); }
  float fl=sin(u_sec*(19.+7.*a_m.y)*u_flap+i*2.4); v_f=fl; v_q=a_c*vec2(1.12,.72); vec2 l=a_c*vec2(1.12,.72)*sz*u_big; float w=abs(a_c.x); l.x*=1.-.26*sat(fl); vec3 q=vec3(rot(-a)*(l+vec2(0.,-fl*.16*sz*w*w)),0.); q.z=fl*w*sz*.7*u_big; v_z=z/u_size.y; v_id=i; place(vec3(p+q.xy,z+q.z)); if(v_a<.5) gl_Position=vec4(9.,9.,9.,1.); }`;
const FR = `in vec2 v_q; in float v_a,v_z,v_f; flat in float v_id; uniform vec3 u_coat,u_eye;
float arc(vec2 p,vec2 c,vec2 r){ return (length((p-c)/r)-1.)*min(r.x,r.y); }
void main(){ vec2 p=v_q; p.x=abs(p.x); float x=p.x;
  // a wing: a hooked top edge, a scalloped bottom, long finger bones
  float top=-.16-.34*sin(sat((x-.05)/.52)*PI*.55)*ss(.05,.30,x)+.62*pow(max(x-.48,0.),1.55)+.10*ss(.12,.0,x); float bot=.20-.30*x*x+.0*x; float sc=min(min(arc(p,vec2(.27,.37),vec2(.17,.26)),arc(p,vec2(.58,.30),vec2(.17,.27))),arc(p,vec2(.88,.24),vec2(.16,.30)));
  float w=max(max(top-p.y,p.y-bot),-sc); w=max(w,x-1.03); float body=length((p-vec2(0.,.02))/vec2(.085,.27))-1.; body*=.085; float head=length((p-vec2(0.,-.23))/vec2(.085,.080))-1.; head*=.08; vec2 e=p-vec2(.055,-.33); float ear=max(abs(e.x+e.y*.18)-.034*(sat((e.y+.10)/.13)),max(-e.y-.10,e.y-.05));
  float d=min(w,min(body,min(head,ear))); float aa=fwidth(d)*(1.+max(0.,v_z-.8)*7.); float a=1.-ss(-aa,aa,d); if(a<.01) discard;
  float sk=0.; vec2 wr=vec2(.36,-.47); for(int j=0;j<4;j++){ vec2 b=j==0?vec2(1.02,-.18):j==1?vec2(.735,.13):j==2?vec2(.43,.17):vec2(.10,.12); vec2 g=b-wr; float h=sat(dot(p-wr,g)/dot(g,g)); sk=max(sk,ss(.017,.003,length(p-wr-g*h))); }
  vec3 c=u_coat*(.75+.5*sat(-v_f*.5+.5)); float lit=ss(-.0,-.05,w)*0.+ss(.06,.0,p.y-top); c+=(u_coat*1.7+.035)*sk*.55; c+=vec3(.16,.18,.23)*lit*.55*(1.-.5*x); float fur=ss(.0,-.05,min(body,head)); c=mix(c,u_coat*.55+.05*ss(.1,-.1,p.y+.2)*vn(v_q*70.),fur);
  float ey=length(p-vec2(.032,-.245))-.0125; c+=u_eye*2.6*ss(.008,-.004,ey); o=vec4(c*a,a); }`;

export default define({
  id: "night-shift",
  name: "Night Shift",
  line: "Something disturbs the roost. A thousand bats carry the daylight off.",
  seconds: 2.7,
  // the last thing to move is gone by here
  ends: 0.79,
  cast: ["bat"],
  controls: {
    count: { label: "Bats", min: 100, max: 1600, step: 50, value: 900 },
    size: { label: "Size", min: 0.5, max: 2, step: 0.05, value: 1 },
    flap: { label: "Flap", min: 0.4, max: 2, step: 0.05, value: 1 },
    near: { label: "In your face", min: 0, max: 1.1, step: 0.05, value: 0.9 },
    ragged: { label: "Ragged", min: 0, max: 2, step: 0.05, value: 1 },
    coat: { label: "Coat", type: "color", value: "#0c0c10" },
    eye: { label: "Eyes", type: "color", value: "#ff3b1f" },
  },
  make: (gl) => ({ back: quad(gl, BACK), bat: solid(gl, V, FR), one: actor(gl, "bat", batLook) }),
  scene({ gl, tools, full, mesh, w, h, ox, oy, unit, reach, opts }) {
    const r = rng(23);
    const n = Math.round(opts.count);
    const near = Math.round(n * 0.03);
    const data = [];
    // even cover, so the edge of night is never seen bare
    for (let i = 0; i < n; i++) {
      const wall = i < n - near;
      const x = wall ? ((i * 0.7548776662) % 1) * w * 1.1 - w * 0.05 : w / 2 + (r() - 0.5) * w * 1.6;
      const y = wall ? ((i * 0.5698402910) % 1) * h * 1.1 - h * 0.05 : h / 2 + (r() - 0.5) * h * 1.6;
      data.push(x, y, i, (wall ? 34 + 74 * r() ** 2.2 : 50 + 60 * r()) * unit * (wall ? Math.min(1.5, Math.sqrt(900 / n)) : 1), r(), r(), wall ? 0 : 1);
    }
    const bats = mesh([4, 3], { each: true }).fill(new Float32Array(data));
    // the few that come close enough to look at are real ones
    const few = Array.from({ length: Math.round(7 * Math.min(1.5, opts.near + 0.15)) }, (_, i) => {
      const a = i * 2.4 + 0.5, out = 0.95 + 0.25 * r();
      return { t0: 0.02 + 0.055 * i + 0.02 * r(), life: 0.36 + 0.1 * r(), x: w / 2 + Math.cos(a) * w * out, y: h * 0.42 + Math.sin(a) * h * out, turn: r() - 0.5, big: 0.8 + 0.5 * r(), beat: r() };
    });
    return (t, sec, base) => {
      const u = { ...base, u_reach: reach, u_ragged: opts.ragged, u_big: opts.size, u_flap: opts.flap, u_near: opts.near, u_coat: hex(opts.coat), u_eye: hex(opts.eye) };
      tools.back(u);
      full.draw();
      blend(gl, "over");
      tools.bat(u);
      bats.draw();
      for (const b of few) {
        const k = (t - b.t0) / b.life;
        if (k <= 0 || k >= 1) continue;
        const e = k ** 1.4, wob = Math.sin(k * 9 + b.beat * 9) * h * 0.03;
        const dx = b.x - ox;
        tools.one(base, {
          x: ox + dx * e, y: oy + (b.y - oy) * e - Math.sin(k * Math.PI) * h * 0.12 + wob,
          size: h * (0.08 + 0.44 * k ** 1.8) * b.big * opts.size, z: 0.2,
          yaw: -Math.PI / 2 + Math.max(-0.9, Math.min(0.9, (dx / w) * 1.1)) + b.turn * 0.3, pitch: 0.1 + 0.35 * b.turn, roll: -0.35 * (dx / w) + 0.15 * Math.sin(k * 7 + b.beat * 6),
          clip: ["fly", (sec * 5.5 * opts.flap + b.beat) % 1], floor: 0, shadow: 0.5 * (1 - k), rim: hex(opts.eye).map((v) => v * 0.05),
        });
      }
      return { bloom: 0.5 };
    };
  },
});
