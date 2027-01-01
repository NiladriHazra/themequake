import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the old page steps back, and the new one comes up over it like a sheet on a phone
const body = `uniform float u_up,u_back,u_round,u_dim;
float card(vec2 p,vec2 h,float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ vec2 p=start(); float px=2./u_size.y; float s=1.-.07*u_back; vec2 q=(p-vec2(0.,.03*u_back))/s; float d=card(q,vec2(asp,1.),max(u_round*u_back,1e-4)); 
  vec3 c=mix(Was(q)*(1.-.45*u_dim*u_back),vec3(.02),u_back>0.?ss(-px*.5,px*.5,d):0.); 
  float y=-2.*(1.-u_up); vec2 n=p-vec2(0.,y); float r=max(u_round*ss(1.,.92,u_up),1e-4); float e=card(n-vec2(0.,-1.),vec2(asp,2.),r); 
  c*=1.-.45*exp(-max(e,0.)*7.)*ss(0.,.05,u_up)*(1.-u_up*.5); float in2=u_up>=1.?1.:u_up<=0.?0.:ss(px*.5,-px*.5,e); vec3 b=n.y<-1.?vec3(0.):Next(n); c=mix(c,b,in2); o=vec4(c,1.); }`;

export default define({
  id: "sheet",
  name: "Sheet",
  line: "The old page steps back and dims while the new one comes up over it.",
  seconds: 0.75,
  controls: {
    round: { label: "Corners", min: 0, max: 0.16, step: 0.005, value: 0.06 },
    dim: { label: "Dim", min: 0, max: 1.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    // quick away, a long soft landing, and no bounce
    const k = 1 - Math.pow(1 - t, 3.6) * (1 + 2.6 * t);
    tools({ ...base, u_up: Math.min(1, Math.max(0, k)), u_back: Math.min(1, k * 1.15), u_round: opts.round, u_dim: opts.dim });
    full.draw();
  },
});
