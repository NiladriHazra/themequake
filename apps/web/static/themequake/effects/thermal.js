import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// brightness read as temperature. heat spreads out from the button, and hot things blur a little at the edges
const body = `uniform float u_heat,u_soft,u_flow,u_far;
vec3 hot(float x){ x=sat(x); vec3 c=mix(vec3(.015,.01,.07),vec3(.20,.03,.47),ss(0.,.22,x)); c=mix(c,vec3(.76,.08,.44),ss(.20,.44,x)); c=mix(c,vec3(.98,.40,.10),ss(.42,.64,x)); c=mix(c,vec3(1.,.82,.20),ss(.62,.84,x)); return mix(c,vec3(1.,.99,.90),ss(.84,1.,x)); }
float lum(bool nw,vec2 p,float l){ vec2 uv=clamp(toP(p)/u_size,.002,.998); return dot(nw?textureLod(u_new,uv,l).rgb:textureLod(u_old,uv,l).rgb,vec3(.3,.59,.11)); }
void main(){ vec2 p=start(); float d=length(p-O)/u_far; float n=fbm4(p*2.3+vec2(T*.3,-T*.5)); float s=t*1.42-d*.34-.08*(n-.5); float k=ss(.02,.26,s)*ss(1.06,.72,s); vec2 w=vec2(fbm4(p*3.+vec2(0.,-T*1.2)),fbm4(p*3.+vec2(5.,-T*1.1)))-.5; vec2 q=p+w*.045*k*u_flow; float ch=ss(.44,.70,s); float l=2.3*k*u_soft; float a=mix(lum(false,q,l),lum(true,q,l),ch)*.62+.38*mix(lum(false,q,l+3.),lum(true,q,l+3.),ch); float peak=exp(-pow((s-.52)*4.2,2.)); float x=.12+a*.66+peak*.34*u_heat*(.7+.6*n)+.10*(n-.5); x+=.02*sin(p.y*u_size.y*.22)*k; vec3 page=mix(Was(q),Next(q),ch); vec3 c=mix(page,hot(x),ss(0.,.75,k)); o=vec4(mix(t<.5?Was(p):Next(p),c,ss(0.,.04,k)),1.); }`;

export default define({
  id: "thermal",
  name: "Thermal",
  line: "The page through a heat camera: it warms up from the button and cools into the other theme.",
  seconds: 1.8,
  controls: {
    heat: { label: "Heat", min: 0.4, max: 1.6, step: 0.05, value: 1 },
    soft: { label: "Softness", min: 0, max: 2, step: 0.05, value: 1 },
    flow: { label: "Shimmer", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_heat: opts.heat, u_soft: opts.soft, u_flow: opts.flow, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
