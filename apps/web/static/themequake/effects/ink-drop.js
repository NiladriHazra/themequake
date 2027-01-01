import { hex, painted, target } from "../core/gl.js";
import { define } from "../core/show.js";

// ink let into water from the top. it sinks in heavy plumes, each one rolling over at the head, and what it leaves behind as it thins is the other page
// first its shape: how thick it stands at every point, and how much of it there is
const SHAPE = `uniform float u_curl,u_wide;
vec2 curl(vec2 q){ float e=.05; return vec2(vn(q+vec2(0.,e))-vn(q-vec2(0.,e)),vn(q-vec2(e,0.))-vn(q+vec2(e,0.)))/(2.*e); }
float fell(float n,float k){ vec3 h=hash3(n*4.7+2.); k=max(k-.07*h.x,0.); return k*(1.35+.9*h.y)+k*k*(2.3+1.7*h.z); }
void main(){ vec2 p=start(); float drop=t*1.3+t*t*2.3; 
  // the water folds it, more and more the longer it has been falling
  vec2 q=p; float age=ss(0.,.5,t); float s=1.5,a=.125*u_curl*(.25+.75*age); for(int i=0;i<4;i++){ q+=curl((q+vec2(0.,drop*.82))*s+vec2(float(i)*9.1,T*.16))*a/s*1.25; s*=1.9; a*=.86; }
  float w=.44*u_wide; float i0=floor(q.x/w); float d=1e3,roll=0.; 
  for(int j=-2;j<=2;j++){ float i=i0+float(j); vec3 h=hash3(i*7.3+1.); vec2 c=vec2((i+.5+(h.x-.5)*.55)*w,1.42-fell(i,t)); float r=w*(.44+.30*h.y); vec2 e=q-c; 
    // the head rolls outward and back up on both sides
    float sd=e.x<0.?-1.:1.; vec2 v=vec2(sd*r*.78,r*.42); vec2 f=e-v; float g=exp(-dot(f,f)/(r*r*.42)); e=rot(sd*g*2.35*u_curl)*f+v; roll+=g; 
    float cap=length(e*vec2(.90,1.02))-r*.80; float up=max(e.y,0.); float stem=max(abs(e.x+.05*sin(up*7.+i))-r*(.30+.70*ss(.3,1.5,up)),-e.y); d=min(d,smin(cap,stem,r*.75)); }
  float sheet=1.46-t*.50-t*t*1.75-t*t*t*t*1.9; d=smin(d,sheet-q.y,.30); 
  float in1=-d; float cover=ss(-.012,.085,in1); 
  // folds inside folds
  vec2 b=q*vec2(2.5,1.7)+vec2(0.,drop*2.0); float n1=vn(b+1.7*vn(b*.7+3.)),n2=vn(b*2.3+2.1*n1+7.),n3=vn(b*5.1+3.*n2); float fold=(1.-abs(2.*n1-1.))*.64+(1.-abs(2.*n2-1.))*.28+(1.-abs(2.*n3-1.))*.08; 
  float k=sat(in1/.30); float h=sqrt(max(1.-(1.-k)*(1.-k),0.)); h=h*(.34+.86*fold); 
  // it thins from the top: first in the creases, then everywhere
  float gone=p.y-(2.10-t*.75-t*t*3.15)+.34*(vn(q*2.1+vec2(3.,drop*1.3))-.5); float thin=1.-ss(-.30,.42,gone+.42*(.5-fold)); o=vec4(h,cover*thin,fold,thin); }`;
const PAINT = `uniform sampler2D u_shape; uniform vec3 u_ink,u_tone; uniform float u_dense;
vec4 S(vec2 u){ return texture(u_shape,vec2(u.x,1.-u.y)); }
void main(){ vec2 p=start(); vec2 u=v_uv; vec2 px=vec2(u_size.y/u_size.x,1.)*.0032; vec4 m=S(u); 
  float l=S(u-vec2(px.x,0.)).x,r=S(u+vec2(px.x,0.)).x,a=S(u-vec2(0.,px.y)).x,b=S(u+vec2(0.,px.y)).x; vec2 wx=px*5.; float L1=S(u-vec2(wx.x,0.)).x,R1=S(u+vec2(wx.x,0.)).x,A1=S(u-vec2(0.,wx.y)).x,B1=S(u+vec2(0.,wx.y)).x; 
  vec3 N=normalize(vec3((l-r)*1.5+(L1-R1)*.62,(b-a)*1.5+(B1-A1)*.62,.62)); float ao=sat(1.-max((L1+R1+A1+B1)*.25-m.x,0.)*2.6); 
  float dens=m.y*u_dense; 
  // the page bends where the ink is, and has changed by the time it shows again
  vec2 bend=N.xy*.030*m.y; vec3 page=mix(Was(p+bend),Next(p+bend),step(p.y,2.)*(1.-ss(.55,.95,m.w))*step(.001,t));  
  float key=sat(dot(N,normalize(vec3(-.45,.72,.55)))); float side=sat(dot(N,normalize(vec3(.8,-.25,.35)))); float edge=pow(1.-N.z,1.6); 
  vec3 deep=u_ink*vec3(.10,.12,.24); vec3 c=mix(deep,u_ink*.95,ss(.18,.82,key)*ao); c=mix(c,u_tone,ss(.60,1.,key)*ao*.70); c+=u_tone*side*.26*ao; c+=mix(u_tone,vec3(1.),.35)*pow(key,7.)*.22*ao; c+=mix(u_ink,u_tone,.6)*edge*.34; 
  // thin ink is stained glass, thick ink is solid
  float op=1.-exp(-dens*(.35+3.6*m.x*m.x)*1.5); vec3 stain=exp(-(1.-mix(u_ink,u_tone,.5))*dens*2.2); c=mix(page*stain,c,ss(.15,1.,op)); o=vec4(mix(c,Next(p),ss(.94,1.,t)),1.); }`;

export default define({
  id: "ink-drop",
  name: "Ink Drop",
  line: "Ink sinks through the page in curling plumes, and the other theme is there when it thins.",
  seconds: 3.4,
  controls: {
    ink: { label: "Ink", type: "color", value: "#1c2fa8" },
    tone: { label: "Light in it", type: "color", value: "#9a6bff" },
    curl: { label: "Curl", min: 0.2, max: 1.6, step: 0.05, value: 1 },
    wide: { label: "Plume width", min: 0.6, max: 1.8, step: 0.05, value: 1 },
    dense: { label: "Thickness", min: 0.4, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => ({ shape: painted(gl, SHAPE), paint: painted(gl, PAINT) }),
  scene({ k, gl, tools, full, mesh, w, h, opts }) {
    // ink has no hard detail, so its shape is worked out small
    const W = Math.round(Math.min(900, w * 0.72));
    const to = target(gl, W, Math.round((W * h) / w));
    const hold = mesh([2], { each: true });
    const free = hold.free;
    hold.free = () => (to.free(), free());
    return (t, sec, base) => {
      const u = { ...base, u_ink: hex(opts.ink), u_tone: hex(opts.tone), u_curl: opts.curl, u_wide: opts.wide, u_dense: opts.dense };
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
      gl.viewport(0, 0, to.w, to.h);
      tools.shape(u);
      full.draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, k.chain[0].fbo);
      gl.viewport(0, 0, k.W, k.H);
      tools.paint({ ...u, u_shape: to.tex });
      full.draw();
      return { bloom: 0.06 };
    };
  },
});
