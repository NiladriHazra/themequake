import { hex, mix, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { wash } from "../core/trail.js";

const N = 16;
// every print is a hole into the other theme. the last one is the whole dog landing in the middle of the page
const back = `uniform float u_steps[${N * 4}],u_S,u_go,u_spread,u_press; uniform vec3 u_glow;
float el(vec2 p,vec2 c,vec2 r){ p-=c; float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-3); }
// a real dog's print: a three lobed pad, four toes like drops, and a nick from every claw
float toe(vec2 p,vec2 c,float a){ p=rot(a)*(p-c); p.y*=1.+1.1*p.x; return el(p,vec2(0.),vec2(.205,.128)); }
float paw(vec2 p){ p.y=abs(p.y); float d=smin(el(p,vec2(-.02,0.),vec2(.20,.22)),el(rot(-.5)*(p-vec2(-.25,.235)),vec2(0.),vec2(.20,.145)),.16); d=smin(d,el(p,vec2(-.24,0.),vec2(.15,.15)),.07);
  d=min(d,min(toe(p,vec2(.50,.165),-.06),toe(p,vec2(.20,.475),-.38))); return min(d,min(el(rot(-.10)*(p-vec2(.80,.185)),vec2(0.),vec2(.062,.021)),el(rot(-.5)*(p-vec2(.475,.60)),vec2(0.),vec2(.060,.021)))); }
void main(){ vec2 p=v_uv*u_size; float H=u_size.y,s=1e3; vec2 push=vec2(0.); float dim=0.;
  for(int i=0;i<${N};i++){ vec2 at=vec2(u_steps[i*4],u_steps[i*4+1]); float when=u_steps[i*4+2],an=u_steps[i*4+3],k=u_t-when; if(k<-.02) continue; vec2 d=p-at; float r=length(d);
    // the shadow of a foot that is about to land
    vec2 l=rot(an)*d; if(k<0.){ float near=1.+k/.02; dim=max(dim,near*.28*(1.-ss(-.25,.3*near+.12,paw(l/u_S*(1.15-.15*near))))); continue; }
    float in_=ss(0.,.012,k)*(1.+.22*exp(-k*70.)*sin(k*190.)); 
    float q=paw(l/(u_S*max(in_,.05)))*u_S; s=min(s,q);
    float w=(r-u_S*.9-k*H*1.3)/(H*.045); push+=d/max(r,1.)*exp(-w*w)*exp(-k*26.)*u_press; }
  float k=u_t-u_go; vec2 d=p-u_size*.5; vec2 l=rot(-PI*.5+.14)*d; if(k>-.07&&k<0.){ float near=1.+k/.07; dim=max(dim,near*.34*(1.-ss(-.35,.5-.3*near,paw(l/(H*.46*u_spread)*(1.3-.3*near)+vec2(.18,0.))))); }
  if(k>=0.){ float in_=ss(0.,.016,k)*(1.+.10*exp(-k*40.)*sin(k*95.)),go=max(k-.07,0.)/(.93-.07-u_go); float S=H*(.46*u_spread*max(in_,.05)+15.*go*go*go+1.2*go); s=min(s,paw(l/S+vec2(.18*(1.-sat(go*1.4)),0.))*S); float r=length(d),w=(r-H*.3-k*H*2.2)/(H*.07); push+=d/max(r,1.)*exp(-w*w)*exp(-k*15.)*u_press*2.2; }
  float px=.75,on=ss(-px,px,-s); vec2 n=vec2(dFdx(s),dFdy(s)); n/=max(length(n),1e-4); float U=u_unit;
  // the page has thickness: it is pressed down at the lip, lit on one side and in shadow on the other
  float lip=exp(-max(s,0.)/(3.6*U)),side=dot(n,normalize(vec2(.5,.85))); vec3 a=was(p-push*15.*U+n*lip*5.*U*(1.-on)); a+=lip*u_press*(max(-side,0.)*vec3(.20)-a*max(side,0.)*.42); a*=1.-dim;
  vec3 b=next(p-push*6.*U); float in2=max(-s,0.); b*=1.-.62*exp(-in2/(9.*U))*sat(.55-.6*side)*ss(.98,.8,u_t); b+=u_glow*exp(-in2/(16.*U))*.16*ss(.98,.8,u_t); o=vec4(mix(a,b,on),1.); }`;

export default define({
  id: "fetch",
  name: "Zoomies",
  line: "A puppy you never see tears round your page, then lands in the middle of it with one enormous paw.",
  seconds: 2.8,
  beats: [[0, 0.01], [0.6, 0.6], [1, 0.93]],
  controls: {
    size: { label: "Paws", min: 0.5, max: 1.8, step: 0.05, value: 1 },
    wild: { label: "Wildness", min: 0, max: 2, step: 0.05, value: 1 },
    spread: { label: "Last paw", min: 0.6, max: 1.5, step: 0.05, value: 1 },
    press: { label: "Weight", min: 0, max: 2, step: 0.05, value: 1 },
    glow: { label: "Glow", type: "color", value: "#ffd9a0" },
  },
  make: (gl) => ({ back: wash(gl, back) }),
  scene({ tools, full, w, h, ox, oy, opts }) {
    const S = Math.min(h * 0.106, w * 0.128) * opts.size;
    const cx = w / 2, cy = h / 2, rx = Math.min(w * 0.36, h * 0.95), ry = h * 0.31;
    const a0 = Math.atan2((oy - cy) / ry, (ox - cx) / rx || 1e-3), way = ox > cx ? -1 : 1;
    // away from the button, once right round the page, then straight through the middle of it
    const path = (u) => {
      const a = a0 + way * (0.35 + u * 6.1), wob = opts.wild * 0.13 * Math.sin(u * 17);
      const lap = [cx + Math.cos(a) * rx * (1 + wob), cy + Math.sin(a) * ry * (1 - wob)];
      const off = ss(0, 0.17, u), home = ss(0.8, 1, u);
      return [mix(mix(ox, lap[0], off), cx, home), mix(mix(oy, lap[1], off), cy, home)];
    };
    const line = [...Array(401)].map((_, i) => path(i / 400)), far = [0];
    for (let i = 1; i < 401; i++) far[i] = far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const steps = new Float32Array(N * 4), LAST = 0.5;
    for (let i = 0; i < N; i++) {
      const want = ((i + 0.35) / N) * far[400];
      const j = Math.min(399, Math.max(1, far.findIndex((d) => d >= want)));
      const [dx, dy] = [line[j + 1][0] - line[j - 1][0], line[j + 1][1] - line[j - 1][1]], L = Math.hypot(dx, dy) || 1;
      const s = i % 2 ? 1 : -1;
      // a bounding run: they land two and two
      const when = 0.03 + ((Math.floor(i / 2) + (i % 2) * 0.34) / (N / 2)) * LAST;
      steps.set([line[j][0] - (dy / L) * S * 0.62 * s, line[j][1] + (dx / L) * S * 0.62 * s, when, Math.atan2(dy, dx) + s * 0.1], i * 4);
    }
    return (t, sec, base) => {
      tools.back({ ...base, u_steps: steps, u_S: S, u_go: 0.6, u_spread: opts.spread, u_press: opts.press, u_glow: hex(opts.glow) });
      full.draw();
      return { bloom: 0.12 };
    };
  },
});
