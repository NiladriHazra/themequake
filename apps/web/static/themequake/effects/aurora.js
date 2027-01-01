import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// curtains of light. each one is a fold of a long ribbon seen from below: sharp along its lower edge, and torn into rays above it
const body = `uniform vec3 u_low,u_mid,u_top; uniform float u_rays,u_tall,u_glow;
float hem(float x,float i){ float q=x*.62+i*3.7; return .20*sin(q*1.7+T*.55+i)+.13*sin(q*3.1-T*.7+i*2.)+.10*(vn(vec2(q*2.4,T*.35+i*9.))-.5)*2.; }
float fall(float i){ float k=sat((t-.02-i*.045)/(.80)); k=k*k*(3.-2.*k)*.7+k*.3; return mix(1.45,-2.35,k); }
void main(){ vec2 p=start(); float live=ss(0.,.10,t)*ss(1.,.84,t); float y0=fall(0.)+hem(p.x,0.); float front=p.y-y0; 
  float k=ss(-.10,.34,front); vec3 a=Was(p),b=Next(p),c=mix(a,b,k); 
  // the sky goes dark round the light, in both themes, so the colours are never washed out
  float night=exp(-pow(max(-front,0.)*3.1,2.))*exp(-max(front-.55,0.)*1.5)*live; c*=mix(vec3(1.),vec3(.10,.12,.22),night*.90); 
  vec3 g=vec3(0.); for(int j=0;j<4;j++){ float i=float(j); float b0=fall(i)+hem(p.x,i)+i*.10; float h=p.y-b0; 
    // where a fold turns edge on, the light piles up
    float s=(hem(p.x+.01,i)-hem(p.x-.01,i))/.02; float q=p.x*(7.+i*1.6)+s*1.4+i*11.; float ray=.45*vn(vec2(q*u_rays,T*.9+i))+.35*vn(vec2(q*2.7*u_rays,T*1.5-i))+.20*vn(vec2(q*7.*u_rays,T*2.2)); ray=pow(ray*1.45,2.4)+.12; 
    float tall=(.42+.55*vn(vec2(p.x*1.3+i*5.,T*.5)))*u_tall; float up=exp(-max(h,0.)/tall)*ss(-.035,.02,h); float edge=exp(-pow(max(h,0.)*11.,1.))*ss(-.03,.015,h); 
    vec3 kc=mix(u_low,u_mid,ss(.02,.42,h/u_tall)); kc=mix(kc,u_top,ss(.35,1.05,h/u_tall)); g+=kc*(up*ray*1.25+edge*ray*.75)*(1.-.17*i); g+=u_low*exp(-abs(h)*5.)*.05; } 
  c+=g*live*u_glow*1.05; o=vec4(c,1.); }`;

export default define({
  id: "aurora",
  name: "Aurora",
  line: "Curtains of green and violet light move down the page and leave the other theme behind them.",
  seconds: 2.8,
  controls: {
    low: { label: "Lower edge", type: "color", value: "#3dffa2" },
    mid: { label: "Middle", type: "color", value: "#2fb8ff" },
    top: { label: "Upper edge", type: "color", value: "#a04bff" },
    rays: { label: "Rays", min: 0.4, max: 2, step: 0.05, value: 1 },
    tall: { label: "Height", min: 0.5, max: 2, step: 0.05, value: 1 },
    glow: { label: "Glow", min: 0.3, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, night }) => (t, sec, base) => {
    tools({ ...base, u_low: hex(opts.low), u_mid: hex(opts.mid), u_top: hex(opts.top), u_rays: opts.rays, u_tall: opts.tall, u_glow: opts.glow * (night ? 1 : 0.72) });
    full.draw();
    return { bloom: 0.4 };
  },
});
