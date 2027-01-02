import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// curtains of light, folded back on themselves. they always hang in front of the dark page: going to dark they draw it down behind them, going to light they carry it away
const body = `uniform vec3 u_low,u_mid,u_top; uniform float u_rays,u_tall,u_glow;
// a ribbon walks along s. where it doubles back, x moves slower than s and the light piles up
float hem(float s,float i){ return .17*sin(s*1.25+T*.5+i*2.1)+.08*sin(s*2.9-T*.6+i*4.)+.055*cos(s*5.2+T*.8+i*1.7); }
void main(){ vec2 p=start(); float k0=sat(t/.985); k0=k0*k0*(3.-2.*k0)*.55+k0*.45; float y0=mix(1.42,D>.5?-2.15:-2.85,k0); float front=p.y-y0-hem(p.x,0.)*.9; 
  // going to dark the change rides on the hem. going to light it is the daybreak behind the last of the curtains
  float k=D>.5?ss(-.03,.07,front):ss(1.10,1.50,front+.16*sin(p.x*1.1+T*.4)); vec3 c=mix(Was(p),Next(p),k); 
  float dawn=D>.5?0.:k*(1.-k)*4.; c=mix(c,c*vec3(1.,.93,.90)+vec3(.30,.13,.12),dawn*.60); 
  vec3 g=vec3(0.); for(int j=0;j<2;j++){ float i=float(j); float yb=y0+i*.34; if(p.y<yb-.45) continue; 
    for(int n=0;n<26;n++){ float s=p.x+(float(n)-12.5)*.062+.031*fract(p.x/.062)*0.; s=floor(p.x/.062)*.062+(float(n)-12.5)*.062; float w=s*3.4+T*.55+i*2.6+.9*sin(s*.8+i); float x=s+.34*sin(w); float q=(p.x-x)/.050; if(abs(q)>2.6) continue; 
      // the near side of a fold hangs lower than the far side
      float h=p.y-yb-hem(s,i)+.085*cos(w); if(h<-.06) continue; float ray=.30+1.05*pow(vn(vec2(s*6.5*u_rays+i*9.,T*.8)),1.6); float tall=(.44+.46*vn(vec2(s*1.1+i*5.,T*.4+3.)))*u_tall; float up=exp(-max(h,0.)/tall)*ss(-.05,.05,h); float edge=exp(-max(h,0.)*9.)*ss(-.05,.03,h); float hh=h/u_tall; 
      vec3 kc=mix(u_low,u_mid,ss(.06,.50,hh)); kc=mix(kc,u_top,ss(.38,1.10,hh)); g+=kc*exp(-q*q)*(up*ray*.62+edge*.42)*(1.-.35*i)*(.72+.28*cos(w)); } } 
  // fine rays, then the brightness is rolled off so the colour never burns out to white
  g*=.80+.40*vn(vec2(p.x*46.*u_rays,T*1.7+p.y*.4)); g*=u_glow*1.45*ss(0.,.05,t)*ss(1.,.84,t); float m=max(g.r,max(g.g,g.b)); g*=(1.-exp(-m*1.15))/max(m,1e-4)*.86; 
  g*=D>.5?1.:1.-k; 
  // whatever is written there stays in front of the light
  float lu=dot(c,vec3(.3,.59,.11)); c=c*(1.-.35*ss(.0,.8,m)*(1.-ss(.45,.8,lu)))+g*(1.-.80*ss(.25,.75,lu)); o=vec4(c,1.); }`;

export default define({
  id: "aurora",
  name: "Aurora",
  line: "Curtains of green and violet light move down the page and leave the other theme behind them.",
  seconds: 3,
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
