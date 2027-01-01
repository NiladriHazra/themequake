import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// three mirrors in a tube. the folds grow out of the flat page one after the other and go back the same way
const body = `uniform float u_n,u_spin,u_fringe;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec3 tube(vec2 p,float turnBy,out float seam){ vec2 q=p; float r=length(q),a=atan(q.y,q.x)+turnBy*.5; float w=TAU/u_n; float m=mod(a,w*2.); float f=abs(m-w)-w*.5; 
  seam=min(abs(abs(m-w)),w-abs(m-w))*r; vec2 z=r*vec2(cos(f),sin(f)); z=turn(-turnBy,z*.82-vec2(.34,.0))+vec2(.10,.16)*sin(turnBy+vec2(0.,1.3));
  // a second pair of mirrors across the first
  float L=.96; vec2 y=abs(mod(z+L,4.*L)-2.*L)-L; return vec3(y,f); }
void main(){ vec2 p=start(); float by=u_spin*(io(t)*TAU*.5); float seam; vec3 z=tube(p,by,seam);
  // each ring of the page folds a moment after the one inside it
  float r=length(p)/length(vec2(asp,1.)); float kk=io(min(t,1.-t)/.42*1.5-r*.5); vec2 q=mix(p,z.xy,kk); float ch=ss(.44,.56,t+.05*(.5-r));
  vec3 c; float f=.0045*u_fringe*kk*(1.-kk*.5); for(int i=0;i<3;i++){ float j=float(i)-1.; vec2 at=q*(1.+j*f); c[i]=mix(Was(at),Next(at),ch)[i]; }
  // light down the tube: every mirror is a little darker than the last, and the joins catch a line
  float face=.5+.5*sin(z.z*3.+by); c*=mix(1.,.80+.28*face,kk); c+=vec3(.9,.95,1.)*exp(-seam*130.)*.22*kk; c*=mix(1.,1.-.55*pow(r,3.),kk); o=vec4(c,1.); }`;

export default define({
  id: "kaleidoscope",
  name: "Kaleidoscope",
  line: "The page folds into mirrors, turns once and unfolds as the other theme.",
  seconds: 2.2,
  controls: {
    mirrors: { label: "Mirrors", min: 3, max: 10, step: 1, value: 6 },
    turn: { label: "Turn", min: -2, max: 2, step: 0.05, value: 1 },
    fringe: { label: "Colour", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_n: opts.mirrors, u_spin: opts.turn, u_fringe: opts.fringe });
    full.draw();
  },
});
