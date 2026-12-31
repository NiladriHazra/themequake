import { mix, painted, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { ease } from "../core/trail.js";

// the other page is printed on a roller blind. it hangs from the top and sags where the weight is
const body = `uniform float u_low,u_at,u_sag,u_sway,u_wood; uniform vec3 u_tone;
float edge(float x){ float d=x-u_at; return u_low-u_sag*.10*exp(-d*d*5.)+.012*sin(x*3.+T*5.)*abs(u_sway); }
void main(){ vec2 p=start(); float y=edge(p.x),px=2./u_size.y,s=p.y-y; float bar=.022; vec3 c=Was(p); float sh=ss(-.20,.0,s+bar*1.)*(1.-step(0.,s+bar*2.)); vec2 sp=p+vec2(.03,.075); float s2=sp.y-edge(sp.x)+bar*2.; c*=1.-.42*ss(-.10,.05,s2)*step(-.2,1.-u_low);
  if(s>0.){ float hang=max(1.-y,.001),v=(1.-p.y)/hang; float tens=exp(-abs(p.x-u_at)*2.6)*v; float fold=sin((p.x-u_at)*26./(1.+v*2.)+vn(vec2(p.x*4.,2.))*4.)*u_sag*.5*tens; float wav=sin(p.y*9.+T*7.)*u_sway; vec2 q=p+vec2(fold*.006,(1.-u_low>1.9?0.:(y-u_low)*v)*-1.*0.+wav*.004); vec3 b=Next(q); float calm=ss(-1.02,-.80,u_low)*1.; b*=1.+(fold*.16+wav*.09)*calm; b+=vec3(1.)*(.05*ss(.4,1.,fold)+.02*wav)*calm*u_sag; float weave=(vn(p*vec2(620.,90.))-.5)*.035; b+=weave*calm; b*=1.-.35*exp(-(1.-p.y)*22.)*calm; b+=.05*exp(-s*24.)*calm; c=b; }
  // the wooden bar along the bottom, and the roll at the top
  float r=(s+bar)/bar; if(abs(r)<1.1&&u_low<1.2){ float n=sqrt(max(1.-r*r,0.)); float grain=vn(vec2(p.x*5.,s*160.+vn(vec2(p.x*2.,1.))*6.)); vec3 wd=u_tone*(.72+.45*grain); vec3 l=wd*(.30+.95*sat(r*.75+n*.62))+pow(sat(r*.55+n*.80),18.)*.55; c=mix(c,l,ss(1.03,.95,abs(r))); }
  float R=.05*(1.-.3*sat((1.-u_low)*.5)),ry=(p.y-1.+R*.35)/R; float have=ss(1.2,1.06,u_low)*(1.-ss(.55,.95,-u_low)); if(abs(ry)<1.&&have>0.){ float n=sqrt(1.-ry*ry); vec3 b=Next(vec2(-asp*.988,.2))*(.35+.8*sat(ry*.3+n*.85))+pow(sat(ry*.4+n*.9),14.)*.12; c=mix(c,b,have*ss(1.,.94,abs(ry))); } else if(p.y<1.-R*1.3) c*=1.-.35*have*exp(-(1.-R*1.35-p.y)*16.);
  o=vec4(c,1.); }`;

// the arms go up to the bar, wherever the body swings to
const UP = 1.3, L = "mixamorig:Left", R = "mixamorig:Right", X = [1, 0, 0], Z = [0, 0, 1];
const arm = (S, side, y) => [S + "Arm", S + "ForeArm", S + "Hand", [side * 0.3, y, 0.06], [side, 0, -0.3]];

export default define({
  id: "blind",
  name: "Swing Shift",
  line: "A chimp grabs the bar and rides the blind down. Three good yanks and it is night.",
  cast: ["chimp"],
  seconds: 3.3,
  ends: 0.97,
  controls: {
    size: { label: "Chimp", min: 0.5, max: 1.8, step: 0.05, value: 1 },
    wood: { label: "Bar", type: "color", value: "#d79a5b" },
    sag: { label: "Weight", min: 0, max: 2.5, step: 0.05, value: 1 },
    swing: { label: "Swing", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, body), chimp: actor(gl, "chimp", { fur: { long: 0.05, strands: 90, shells: 20, comb: [0, -0.7, -0.3] }, sheen: 0.5, expo: 1.35 }) }),
  scene({ tools, full, w, h, ox, opts }) {
    const size = Math.min(h * 0.26, w * 0.34) * opts.size;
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
      const low1 = 1.1 - low * 2.15;
      const weight = opts.sag * ss(0.1, 0.16, t) * (0.6 + 0.8 * jolt) * (1 - ss(0.72, 0.8, t));
      tools.back({ ...base, u_low: low1, u_at: ((x - w / 2) / h) * 2, u_sag: weight, u_sway: jolt * 0.8, u_wood: 1, u_tone: tone });
      full.draw();
      const bar = h / 2 - (low1 - 0.022 - weight * 0.1) * (h / 2);
      // leaps up from below to catch it, and drops out of the bottom at the end
      const jump = 1 - grab;
      const y = bar + size * UP + jump * h * 1.0;
      const swing = Math.sin(t * 17 + 0.9) * 0.26 * opts.swing * ss(0.12, 0.2, t);
      const kick = Math.sin(sec * 11) * 0.45 + jolt * 0.55;
      const sway = Math.sin(t * 17 - 0.6) * opts.swing * ss(0.12, 0.2, t), tuck = 0.35 + 0.9 * jolt + 0.7 * jump;
      if (y < h + size * 1.7)
        tools.chimp(base, {
          x: x - Math.sin(swing) * size, y, z: 0.22, size, yaw: 0.3 * Math.sin(t * 9) * side, pitch: 0.04, roll: swing, shadow: 0.8, floor: 0,
          reach: [arm(L, 1, UP - 0.12 * jump), arm(R, -1, UP - 0.2 * jump)],
          bend: {
            [L + "UpLeg"]: [[X, -tuck - 0.25 * sway], [Z, 0.22 + 0.2 * sway]], [R + "UpLeg"]: [[X, -tuck * 0.7 + 0.25 * sway], [Z, -0.22 + 0.2 * sway]],
            [L + "Leg"]: [X, tuck * 1.5 + 0.2 * kick], [R + "Leg"]: [X, tuck * 1.2 - 0.2 * kick],
            "mixamorig:Spine1": [Z, 0.12 * sway], "mixamorig:Head": [[[0, 1, 0], 0.5 * Math.sin(t * 13)], [X, 0.12 + 0.2 * jolt]],
          },
        });
      const i = Math.floor(sec * 60), s = jolt * 0.0022;
      return { bloom: 0.15, shake: [0, Math.cos(i * 7.7) * s] };
    };
  },
});
