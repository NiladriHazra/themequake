import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// every firefly carries a small pool of light, and the other theme is what the light shows. the pools widen until they meet
const body = `uniform vec3 u_glow; uniform float u_many,u_dusk;
void main(){ vec2 p=start(); float k=ss(0.,.30,t)*ss(1.,.72,t); float m=0.; vec3 gl=vec3(0.); float warm=0.;
  for(int i=0;i<24;i++){ float n=float(i); if(n>=u_many) break; vec2 h=hash2(vec2(n,3.)); vec2 g=vec2(mod(n,6.),floor(n/6.)); float rows=ceil(u_many/6.); vec2 c=asp>1.?vec2((g.x+.2+.6*h.x)/6.,(g.y+.2+.6*h.y)/rows):vec2((g.y+.2+.6*h.x)/rows,(g.x+.2+.6*h.y)/6.); c=(c*2.-1.)*vec2(asp,1.); 
    float s=n*2.4; c+=.13*vec2(sin(T*(1.1+h.x)+s)+.5*sin(T*2.7+s*3.),cos(T*(.9+h.y)+s*1.7)+.5*sin(T*2.3+s)); float b=.05+.24*hash(vec2(n,40.)); float age=sat((t-b)/(.90-b)); float r=(.03+.16*ss(0.,.3,age)+1.05*age*age*age)*min(1.,.40+asp*.40); float d=length(p-c); m+=exp(-d*d/(r*r))*ss(0.,.04,age); float beat=.55+.45*sin(T*(3.+2.*h.y)+s*5.); float on=ss(0.,.06,t-b)*ss(.98,.74,t); gl+=(vec3(1.,1.,.86)*ss(.0075,.003,d)*1.2+u_glow*(.00042/(d*d+.0005))*beat+u_glow*(exp(-d*11.)*.17+exp(-d*5.)*.10*D)*beat)*on; warm+=exp(-d*3.2)*on*beat; }
  float see=ss(.10,.95,m); see=max(see,ss(.74,.96,t)); float lit=mix(mix(.34,1.,ss(.15,1.5,m)),1.,ss(.62,.96,t)); vec3 a=Was(p)*mix(vec3(1.),mix(vec3(.20,.25,.36),vec3(.135,.17,.28),D),k*min(u_dusk,1.1)); vec3 b2=Next(p)*mix(vec3(1.),mix(vec3(1.),vec3(1.,.90,.66),.75)*(.78+.20*min(warm,1.4)),k)*lit; vec3 c=mix(a,b2,see); c+=u_glow*see*(1.-see)*.13*k; o=vec4(c+gl,1.); }`;

export default define({
  id: "fireflies",
  name: "Fireflies",
  line: "Dusk falls, fireflies come out, and each one lights up a little of the other theme.",
  seconds: 2.8,
  controls: {
    glow: { label: "Glow", type: "color", value: "#d8ff6a" },
    many: { label: "Fireflies", min: 6, max: 24, step: 1, value: 18 },
    dusk: { label: "Dusk", min: 0, max: 1.4, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_glow: hex(opts.glow), u_many: opts.many, u_dusk: opts.dusk });
    full.draw();
    return { bloom: 0.3 };
  },
});
