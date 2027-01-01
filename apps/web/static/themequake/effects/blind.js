import { mix, painted, sat, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { ease } from "../core/trail.js";
import monkey from "../models/monkey.js";

// the other page is printed on a roller blind. it hangs from the top and sags where the weight is
const body = `uniform float u_low,u_at,u_sag,u_sway,u_wood; uniform vec3 u_tone;
float edge(float x){ float d=x-u_at; return u_low-u_sag*.10*exp(-d*d*5.)+.012*sin(x*3.+T*5.)*abs(u_sway); }
void main(){ vec2 p=start(); float y=edge(p.x),px=2./u_size.y,s=p.y-y; float bar=.022; vec3 c=Was(p); float sh=ss(-.20,.0,s+bar*1.)*(1.-step(0.,s+bar*2.)); vec2 sp=p+vec2(.03,.075); float s2=sp.y-edge(sp.x)+bar*2.; c*=1.-.42*ss(-.10,.05,s2)*step(-.2,1.-u_low);
  if(s>0.){ float hang=max(1.-y,.001),v=(1.-p.y)/hang; float tens=exp(-abs(p.x-u_at)*2.6)*v; float fold=sin((p.x-u_at)*26./(1.+v*2.)+vn(vec2(p.x*4.,2.))*4.)*u_sag*.5*tens; float wav=sin(p.y*9.+T*7.)*u_sway; vec2 q=p+vec2(fold*.006,(1.-u_low>1.9?0.:(y-u_low)*v)*-1.*0.+wav*.004); vec3 b=Next(q); float calm=ss(-1.02,-.80,u_low)*1.; b*=1.+(fold*.16+wav*.09)*calm; b+=vec3(1.)*(.05*ss(.4,1.,fold)+.02*wav)*calm*u_sag; float weave=(vn(p*vec2(620.,90.))-.5)*.035; b+=weave*calm; b*=1.-.35*exp(-(1.-p.y)*22.)*calm; b+=.05*exp(-s*24.)*calm; c=b; }
  // the wooden bar along the bottom, and the roll at the top
  float r=(s+bar)/bar; if(abs(r)<1.1&&u_low<1.2){ float n=sqrt(max(1.-r*r,0.)); float grain=vn(vec2(p.x*5.,s*160.+vn(vec2(p.x*2.,1.))*6.)); vec3 wd=u_tone*(.72+.45*grain); vec3 l=wd*(.30+.95*sat(r*.75+n*.62))+pow(sat(r*.55+n*.80),18.)*.55; c=mix(c,l,ss(1.03,.95,abs(r))); }
  float R=.05*(1.-.3*sat((1.-u_low)*.5)),ry=(p.y-1.+R*.35)/R; float have=ss(1.2,1.06,u_low)*(1.-ss(.55,.95,-u_low)); if(abs(ry)<1.&&have>0.){ float n=sqrt(1.-ry*ry); vec3 b=Next(vec2(-asp*.988,.2))*(.35+.8*sat(ry*.3+n*.85))+pow(sat(ry*.4+n*.9),14.)*.12; c=mix(c,b,have*ss(1.,.94,abs(ry))); } else if(p.y<1.-R*1.3) c*=1.-.35*have*exp(-(1.-R*1.35-p.y)*16.);
  o=vec4(c,1.); }`;

// how far its hands are above the middle of it, in its own size
const UP = 1.3;

export default define({
  id: "blind",
  name: "Swing Shift",
  line: "A monkey grabs the bar and rides the blind down. Three good yanks and it is night.",
  seconds: 2.9,
  beats: [[0, 0], [0.5, 0.42], [1, 0.84]],
  controls: {
    size: { label: "Monkey", min: 0.5, max: 1.8, step: 0.05, value: 1 },
    wood: { label: "Bar", type: "color", value: "#d79a5b" },
    sag: { label: "Weight", min: 0, max: 2.5, step: 0.05, value: 1 },
    swing: { label: "Swing", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, body), monkey: sculpt(gl, monkey) }),
  scene({ tools, full, w, h, ox, opts }) {
    const size = Math.min(h * 0.27, w * 0.34) * opts.size;
    const side = ox > w * 0.5 ? -1 : 1;
    const at = w * (0.5 - side * 0.1);
    const pulls = [[0.0, 0], [0.13, 0.15], [0.3, 0.36], [0.47, 0.58], [0.64, 1.03]];
    const n = parseInt(opts.wood.slice(1), 16);
    const tone = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => v ** 1.1);
    return (t, sec, base) => {
      // each yank drops it, overshoots, and gives a little back
      let low = 0, jolt = 0;
      for (let i = 1; i < pulls.length; i++) {
        const [a, to] = pulls[i], was = pulls[i - 1][1], q = (t - a) / 0.15;
        if (q <= 0) break;
        const spring = i === pulls.length - 1 ? sat(q * 0.8) ** 2 * (3 - 2 * sat(q * 0.8)) : 1 - Math.exp(-q * 4.6) * Math.cos(q * 8);
        low += (to - was) * spring;
        jolt = Math.exp(-q * 3) * Math.min(1, q * 9);
      }
      const grab = ease(t / 0.13);
      const x = at + Math.sin(t * 17) * w * 0.035 * opts.swing * ss(0.12, 0.2, t) * (1 - ss(0.6, 0.75, t));
      const low1 = mix(1.3, 1.1, ease(t / 0.07)) - low * 2.15;
      const weight = opts.sag * ss(0.1, 0.16, t) * (0.6 + 0.8 * jolt) * (1 - ss(0.72, 0.8, t));
      tools.back({ ...base, u_low: low1, u_at: ((x - w / 2) / h) * 2, u_sag: weight, u_sway: jolt * 0.8, u_wood: 1, u_tone: tone });
      full.draw();
      const bar = h / 2 - (low1 - 0.022 - weight * 0.1) * (h / 2);
      // leaps up from below to catch it, and drops out of the bottom at the end
      const jump = 1 - grab;
      const y = bar + size * UP + jump * h * 1.0;
      const on = ss(0.1, 0.18, t), swing = Math.sin(t * 17 + 0.9) * 0.24 * opts.swing * on;
      // legs trail the swing, knees come up with every yank, and it has the time of its life
      const sway = Math.sin(t * 17 - 0.5) * opts.swing * on, glee = Math.max(jolt, 1 - ss(0.1, 0.2, t), ss(0.62, 0.68, t));
      const blink = Math.exp(-(((t - 0.27) / 0.014) ** 2)) + Math.exp(-(((t - 0.43) / 0.014) ** 2));
      if (y < h + size * 1.8)
        tools.monkey(base, {
          x: x - Math.sin(swing) * size, y, z: 0.22, size, yaw: (0.16 + 0.3 * Math.sin(t * 9)) * side, pitch: 0.06 + 0.1 * jolt, roll: swing, shadow: 0.9,
          j: [0.2 + 0.8 * jolt + 0.6 * jump, -sway * 0.8, Math.sin(sec * 10) * (0.35 + 0.5 * jolt), 0.14 * Math.sin(t * 13) * on + swing * 0.4, sat(blink), 0.15 + 0.85 * glee, sway],
        });
      const i = Math.floor(sec * 60), s = jolt * 0.0022;
      return { bloom: 0.15, shake: [0, Math.cos(i * 7.7) * s] };
    };
  },
});
