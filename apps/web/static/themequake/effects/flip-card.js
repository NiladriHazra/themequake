import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the whole page lifts off, turns over once and lands, exactly where it was
const body = `uniform float u_a,u_lift,u_round,u_way; uniform vec3 u_floor;
vec3 hit(vec2 p,float a,float Z){ float F=4.2,x=p.x*u_way,c=cos(a),s=sin(a); float d=F*c+x*s; float u=x*(F+Z)/(abs(d)<1e-4?1e-4:d); float k=(F+Z-u*s)/F; return vec3(u*u_way,p.y*k,k); }
float card(vec2 p,vec2 h,float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ vec2 p=start(); if(u_lift<=0.){ o=vec4(t<.5?Was(p):Next(p),1.); return; } float px=2./u_size.y; float Z=1.5*u_lift; 
  vec3 c=u_floor; vec3 h=hit(p,u_a,Z); float r=u_round*ss(0.,.3,u_lift)+1e-4; 
  // its shadow on the floor narrows as it turns
  float w=asp*max(abs(cos(u_a)),.06)*.78; float sh=card(p-vec2(0.,-.10*u_lift),vec2(w,.76),.1); c*=1.-.42*ss(.30,-.16,sh)*ss(0.,.5,u_lift); 
  float d=card(h.xy,vec2(asp,1.),r); float wide=max(length(vec2(dFdx(d),dFdy(d))),px*.5); float in1=h.z>0.?ss(wide*.5,-wide*.5,d):0.; bool back=cos(u_a)<0.; vec3 f=back?Next(vec2(-h.x,h.y)):Was(h.xy); 
  float s=sin(u_a); f*=1.-.34*abs(s); f+=vec3(1.)*.12*exp(-pow((h.x/asp*u_way-.3+1.6*cos(u_a))*2.,2.))*abs(s); c=mix(c,f,in1); o=vec4(c,1.); }`;

export default define({
  id: "flip-card",
  name: "Flip Card",
  line: "The page lifts off, turns over once and lands.",
  seconds: 1,
  controls: {
    lift: { label: "Lift", min: 0.3, max: 2, step: 0.05, value: 1 },
    round: { label: "Corners", min: 0, max: 0.2, step: 0.005, value: 0.07 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w }) => (t, sec, base) => {
    const k = t * t * t * (t * (6 * t - 15) + 10);
    const up = Math.sin(Math.PI * t);
    tools({ ...base, u_a: Math.PI * k, u_lift: up * up * (3 - 2 * up) * opts.lift * Math.min(1, t * 1e4), u_round: opts.round, u_way: ox > w / 2 ? 1 : -1, u_floor: base.u_ink.map((v, i) => (v + (base.u_ground[i] - v) * k) * 0.82) });
    full.draw();
  },
});
