import { mix, painted, sat, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { ease } from "../core/trail.js";
import puppy from "../models/puppy.js";

// the page is a blanket held by one corner. what is near the teeth goes first, the rest follows and bunches up behind
const body = `uniform vec2 u_grip,u_pull; uniform float u_held,u_go,u_fold,u_lag,u_wet;
// where a piece of the page has got to
vec2 put(vec2 P,out float k){ vec2 g=toU(u_grip); float L=length((P-g)*vec2(1.,1.15)); k=1.-ss(0.,1.,sat((L-u_go*(2.*asp+2.2))/(.55+.35*u_lag))); k*=u_held; float squeeze=mix(1.,.13+.17*ss(0.,2.4,L),k*ss(0.,.35,u_go)); vec2 q=g+vec2((P.x-g.x)*mix(1.,.72,k*ss(0.,.3,u_go)),(P.y-g.y)*squeeze+sin(L*4.5-T*15.)*.05*L*k*ss(.05,.4,u_go)); return q+u_pull*k; }
void main(){ vec2 p=start(),g=toU(u_grip),P=p; float k=0.; vec2 e=vec2(.01,0.); float k2;
  // walk back to the piece of page that has landed here
  if(u_held>0.){ float best=9.; vec2 bp=p; float bk=0.; for(int s=0;s<3;s++){ vec2 X=s==0?p:s==1?p-u_pull*.5:g+(p-u_pull-g)/vec2(.72,.24); for(int i=0;i<9;i++){ vec2 f=put(X,k)-p; vec2 dx=(put(X+e.xy,k2)-put(X-e.xy,k2))/.02,dy=(put(X+e.yx,k2)-put(X-e.yx,k2))/.02; float det=dx.x*dy.y-dy.x*dx.y; if(abs(det)<.05) det=det<0.?-.05:.05; vec2 st=vec2(dy.y*f.x-dy.x*f.y,dx.x*f.y-dx.y*f.x)/det; float m=length(st); X-=st*min(1.,.7/max(m,1e-4)); } float er=length(put(X,k)-p); if(er<best-.002){ best=er; bp=X; bk=k; } } P=bp; k=bk; if(best>.02) P=vec2(99.); }
  float px=2./u_size.y; vec2 lim=vec2(asp,1.)-abs(P); float in1=u_held<=0.?1.:ss(-px*2.,px*2.,min(lim.x,lim.y)); vec2 d=P-g; float a=atan(d.y,d.x),L=length(d); float pull=u_held<=0.?0.:sat(k*3.)*(1.-.35*k)+.0; float ten=u_held;
  float w=vn(vec2(a*13.+2.,L*.7))*.6+vn(vec2(a*31.,L*1.6+4.))*.4,w2=vn(vec2(a*13.+2.18,L*.7))*.6+vn(vec2(a*31.+.4,L*1.6+4.))*.4; float amp=ten*u_fold*(exp(-L*1.1)*.7+pull*.9); float sl=(w2-w)*amp*4.; vec3 A=P.x>50.?vec3(0.):Was(P+vec2(-sin(a),cos(a))*(w-.5)*.03*amp); A*=1.-.42*amp*(1.-w)+sl*.55; A+=vec3(1.)*pow(sat(.5-sl*1.3),3.)*.10*amp;
  vec3 B=Next(p); if(u_held>0.){ float dk; vec2 S=p+vec2(.03,.05); vec2 X=P.x>50.?p-u_pull*.5:P; for(int i=0;i<5;i++){ vec2 f=put(X,dk)-S; X-=f*.6; } float m=length(put(X,dk)-S); vec2 l2=vec2(asp,1.)-abs(X); B*=1.-.45*ss(-.10,.10,min(l2.x,l2.y))*ss(.25,.0,m); }
  vec3 edge=vec3(1.)*exp(-abs(min(lim.x,lim.y))*160.)*.12*ten; o=vec4(mix(B,A+edge*in1,in1),1.); }`;

export default define({
  id: "fetch",
  name: "Fetch",
  line: "A puppy trots in, bows, takes your page by the corner and runs off with it.",
  seconds: 3.6,
  ends: 0.97,
  controls: {
    size: { label: "Puppy", min: 0.5, max: 1.8, step: 0.05, value: 1 },
    fold: { label: "Creases", min: 0, max: 2, step: 0.05, value: 1 },
    lag: { label: "Drag", min: 0.3, max: 3, step: 0.05, value: 1.3 },
    wag: { label: "Wag", min: 0, max: 3, step: 0.1, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, body), puppy: sculpt(gl, puppy) }),
  scene({ tools, full, w, h, opts }) {
    const size = Math.min(h * 0.27, w * 0.3) * opts.size;
    const floor = h * 0.97 - size * 0.62;
    const grip = [w * 0.985, h * 0.95];
    return (t, sec, base) => {
      // trots in, bows, turns round for the corner, tugs it backwards twice, then turns again and runs with it
      const inn = ease(t / 0.16), bow = ss(0.16, 0.21, t) * (1 - ss(0.3, 0.35, t));
      const round = ss(0.31, 0.38, t) * (1 - ss(0.56, 0.62, t));
      const bite = ss(0.37, 0.41, t);
      const stand = grip[0] - size * 1.02;
      const tug = Math.sin(sat((t - 0.42) / 0.06) * Math.PI) * 0.35 + ss(0.475, 0.53, t) * 0.75;
      const run = sat((t - 0.55) / 0.41), away = run ** 1.7;
      const x = mix(mix(w + size * 1.6, stand - size * 0.25, inn) + size * 0.25 * bite - tug * size * 0.6, -size * 3.4 - w * 0.75, away);
      const going = t < 0.16 ? 1 - ss(0.12, 0.17, t) : ss(0.55, 0.6, t);
      const trot = sec * (t < 0.2 ? 17 : 23), s = Math.sin(trot) * going, hop = Math.abs(s);
      const yaw = mix(mix(-1.25, -0.55, ss(0.13, 0.19, t)), 1.3, round) + (t > 0.5 ? -0.75 * ss(0.56, 0.62, t) : 0);
      const y = floor - hop * size * 0.13;
      const mouth = [x + Math.sin(yaw) * size * 0.86, y - size * 0.4];
      const pull = [((mouth[0] - grip[0]) / h) * 2, (-(mouth[1] - grip[1]) / h) * 2].map((v) => v * bite);
      tools.back({ ...base, u_grip: grip, u_pull: pull, u_held: bite, u_go: run ** 1.15 * 1.05, u_fold: opts.fold, u_lag: opts.lag });
      full.draw();
      const wag = Math.sin(sec * 24 * (0.5 + 0.5 * opts.wag)) * 0.6 * opts.wag * (0.4 + 0.6 * (1 - going));
      const strain = ss(0.42, 0.45, t) * (1 - ss(0.53, 0.57, t));
      if (x > -size * 2.2) tools.puppy(base, { x, y, z: 0.2, size, yaw, pitch: 0.1, roll: -0.05 * s + 0.1 * strain, j: [s * 0.75 - strain * 0.35, -s * 0.75 - strain * 0.35, -s * 0.75 - strain * 0.35, s * 0.75 - strain * 0.35, wag, 0.1 * s + 0.1 * strain, Math.max(bow, strain * 0.4), mix(0.65, 0.1, bite), 0.25 * hop + 0.1 + 0.3 * strain, t > 0.25 && t < 0.27 ? 1 : 0, bow * 0.1, bow * 0.28 * Math.sin(sec * 7)], shadow: 0.9 });
      return { bloom: 0.2 };
    };
  },
});
