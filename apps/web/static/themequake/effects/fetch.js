import { hex, mix, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { wash } from "../core/trail.js";

const N = 24;
// a dog gallops round the page. every print is a hole into the other theme, they get bigger as it comes closer, and each one keeps spreading until they meet
const back = `uniform float u_steps[${N * 4}],u_S,u_spread,u_press; uniform vec3 u_glow;
float el(vec2 p,vec2 c,vec2 r){ p-=c; float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-3); }
// a real dog's print: a three lobed pad, four toes like drops, and a nick from every claw
float toe(vec2 p,vec2 c,float a){ p=rot(a)*(p-c); p.y*=1.+1.1*p.x; return el(p,vec2(0.),vec2(.205,.128)); }
float paw(vec2 p){ p.y=abs(p.y); float d=smin(el(p,vec2(-.02,0.),vec2(.20,.22)),el(rot(-.5)*(p-vec2(-.25,.235)),vec2(0.),vec2(.20,.145)),.16); d=smin(d,el(p,vec2(-.24,0.),vec2(.15,.15)),.07);
  d=min(d,min(toe(p,vec2(.50,.165),-.06),toe(p,vec2(.20,.475),-.38))); return min(d,min(el(rot(-.10)*(p-vec2(.80,.185)),vec2(0.),vec2(.062,.021)),el(rot(-.5)*(p-vec2(.475,.60)),vec2(0.),vec2(.060,.021)))); }
void main(){ vec2 p=v_uv*u_size; float H=u_size.y,s=1e5,pool=1e5; vec2 push=vec2(0.); float dim=0.;
  for(int i=0;i<${N};i++){ vec2 at=vec2(u_steps[i*4],u_steps[i*4+1]); float when=u_steps[i*4+2],an=u_steps[i*4+3],k=u_t-when; if(k<-.03) continue; float fi=float(i),hind=mod(floor(fi/2.),2.),lr=mod(fi,2.)*2.-1.; float S=u_S*mix(.66,1.25,pow(fi/${N - 1}.,1.3)*u_spread+(1.-u_spread)*.4)*(1.-.12*hind); vec2 d=p-at; float r=length(d);
    // left and right are mirrored, hind feet are narrower, and no two land with the same weight
    vec2 l=rot(an)*d; l.y*=lr; l.x+=l.y*.10; l.y*=1.+.14*hind; float heavy=.85+.3*hash(fi*3.7);
    if(k<0.){ float near=1.+k/.03; dim=max(dim,near*.30*(1.-ss(-.25,.3*near+.12,paw(l/S*(1.25-.25*near))))); continue; }
    // it slides a little as it lands, heel first
    float land=ss(0.,.016,k); vec2 m=l/S; m.x=m.x>0.?m.x:m.x/(1.+.30*(1.-ss(0.,.05,k))); float q=paw(m/max(land,.05))*S*max(land,.05); 
    // then the other theme runs out of it
    float g=max(u_t-.36-when*.52,0.); s=min(s,q);
    if(g>0.){ float an2=atan(d.y,d.x); float run=H*(1.25*pow(g,1.5)+.55*pow(sat((u_t-.70)/.28),2.))*heavy; run*=1.+.10*sin(an2*3.+fi*2.)+.05*sin(an2*7.+fi*5.+k*6.); pool=smin(pool,r-run,H*.05); }
    float w=(r-S*.9-k*H*1.3)/(H*.045); push+=d/max(r,1.)*exp(-w*w)*exp(-k*26.)*u_press*heavy*(S/u_S); }
  s=smin(s,pool,H*.022);
  float px=.75,on=ss(-px,px,-s); vec2 n=vec2(dFdx(s),dFdy(s)); n/=max(length(n),1e-4); float U=u_unit;
  // the page has thickness: it is pressed down at the lip, lit on one side and in shadow on the other
  float lip=exp(-max(s,0.)/(3.6*U)),side=dot(n,normalize(vec2(.5,.85))); vec3 a=was(p-push*15.*U+n*lip*5.*U*(1.-on)); a+=lip*u_press*(max(-side,0.)*vec3(.20)-a*max(side,0.)*.42); a*=1.-dim;
  vec3 b=next(p-push*6.*U); float in2=max(-s,0.); b*=1.-.62*exp(-in2/(9.*U))*sat(.55-.6*side)*ss(.98,.8,u_t); b+=u_glow*exp(-in2/(16.*U))*.16*ss(.98,.8,u_t); o=vec4(mix(a,b,on),1.); }`;

export default define({
  id: "fetch",
  name: "Zoomies",
  line: "A puppy you never see tears round your page, and the other theme wells up from every paw print until they meet.",
  seconds: 2.8,
  controls: {
    size: { label: "Paws", min: 0.5, max: 1.8, step: 0.05, value: 1 },
    wild: { label: "Wildness", min: 0, max: 2, step: 0.05, value: 1 },
    spread: { label: "Closer", min: 0, max: 1.5, step: 0.05, value: 1 },
    press: { label: "Weight", min: 0, max: 2, step: 0.05, value: 1 },
    glow: { label: "Glow", type: "color", value: "#ffd9a0" },
  },
  make: (gl) => ({ back: wash(gl, back) }),
  scene({ tools, full, w, h, ox, oy, opts }) {
    const S = Math.min(h * 0.15, w * 0.17) * opts.size;
    const cx = w / 2, cy = h / 2, rx = Math.min(w * 0.37, h * 0.95), ry = h * 0.3;
    const a0 = Math.atan2((oy - cy) / ry, (ox - cx) / rx || 1e-3), way = ox > cx ? -1 : 1;
    // away from the button, round the page, then across the middle of it and out
    const path = (u) => {
      const a = a0 + way * (0.35 + u * 5.2), wob = opts.wild * 0.11 * Math.sin(u * 17);
      const lap = [cx + Math.cos(a) * rx * (1 + wob), cy + Math.sin(a) * ry * (1 - wob)];
      const off = ss(0, 0.17, u), home = ss(0.74, 1, u);
      return [mix(mix(ox, lap[0], off), cx + way * w * 0.06, home), mix(mix(oy, lap[1], off), cy, home)];
    };
    const line = [...Array(401)].map((_, i) => path(i / 400)), far = [0];
    for (let i = 1; i < 401; i++) far[i] = far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const steps = new Float32Array(N * 4), LAST = 0.62;
    // a gallop: the two front feet land close after each other, then the hind feet pass them
    const beat = [0, 0.2, 0.52, 0.66], along = [0, 0.34, 0.62, 0.86];
    for (let i = 0; i < N; i++) {
      const stride = Math.floor(i / 4), want = ((stride + along[i % 4] + 0.1) / (N / 4)) * far[400];
      const j = Math.min(399, Math.max(1, far.findIndex((d) => d >= want)));
      const [dx, dy] = [line[j + 1][0] - line[j - 1][0], line[j + 1][1] - line[j - 1][1]], L = Math.hypot(dx, dy) || 1;
      const s = i % 2 ? 1 : -1, wide = S * (i % 4 < 2 ? 0.34 : 0.5) * s;
      steps.set([line[j][0] - (dy / L) * wide, line[j][1] + (dx / L) * wide, 0.02 + ((stride + beat[i % 4]) / (N / 4)) * LAST, Math.atan2(dy, dx) + s * 0.12], i * 4);
    }
    return (t, sec, base) => {
      tools.back({ ...base, u_steps: steps, u_S: S, u_spread: opts.spread, u_press: opts.press, u_glow: hex(opts.glow) });
      full.draw();
      return { bloom: 0.12 };
    };
  },
});
