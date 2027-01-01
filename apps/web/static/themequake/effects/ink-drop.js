import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// ink in water. the cloud is one growing ball that the water keeps folding, and the other page is what it leaves when it thins
const body = `uniform vec3 u_ink; uniform float u_far,u_curl,u_dense;
vec2 fold(vec2 p,float k){ float s=2.1; for(int i=0;i<5;i++){ vec2 q=p*s+vec2(float(i)*7.3,T*.22); float e=.06; float n1=vn(q+vec2(0.,e))-vn(q-vec2(0.,e)),n2=vn(q+vec2(e,0.))-vn(q-vec2(e,0.)); p+=vec2(n1,-n2)/(2.*e)*.155*k/s*1.55; s*=1.72; } return p; }
void main(){ vec2 p=start(); float live=ss(0.,.10,t)*ss(1.,.82,t); vec2 d=p-O; float g=pow(sat(t/.74),1.35)*(u_far+.55);
  vec2 q=fold(d,u_curl*(.35+1.1*sat(g)))+0.; float r=length(q);
  float a=(g-r)/(.10+.16*sat(g)); float front=ss(0.,1.,a); float back=pow(sat((t-.22)/.68),1.3)*(u_far+.62); float clear=ss(0.,1.,(back-r)/(.20+.22*sat(back)));
  float wisp=fbm4(q*3.4+vec2(0.,T*.10)); float body=front*(1.-clear); float dens=body*(.55+1.0*ss(.22,.72,wisp))*u_dense;
  float edge=ss(0.,.5,a)*ss(1.6,.3,a); dens+=edge*.42*front*(1.-clear)*(.4+wisp); dens+=ss(0.,.35,clear)*ss(1.,.35,clear)*front*.5*wisp;
  vec2 bend=(q-d)*.10*live; vec3 c=mix(Was(p+bend*front),Next(p+bend*(1.-clear)),clear*step(.001,t));
  c=mix(c,Next(p),ss(.90,1.,t));
  // thin ink only tints what is under it, thick ink hides it. it glows a little where light gets through
  dens*=ss(0.,.04,t)*ss(1.,.9,t); vec3 thin=exp(-(1.-u_ink)*dens*2.9); vec3 milk=mix(u_ink*.34,u_ink*1.15+.06,ss(.25,.85,wisp)*.75); c=c*thin; c=mix(c,milk,sat(1.-exp(-dens*1.55))); 
  o=vec4(c,1.); }`;

export default define({
  id: "ink-drop",
  name: "Ink Drop",
  line: "Ink falls into clear water and unfolds in slow clouds until it fills the page.",
  seconds: 2.6,
  controls: {
    ink: { label: "Ink", type: "color", value: "#1b2a6b" },
    curl: { label: "Curl", min: 0.2, max: 2, step: 0.05, value: 1 },
    dense: { label: "Thickness", min: 0.2, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_ink: hex(opts.ink), u_curl: opts.curl, u_dense: opts.dense, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
