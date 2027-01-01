import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// sauce, poured along the top edge. its front runs in fat drips, and its tail has the other page under it
const body = `uniform vec3 u_sauce; uniform float u_thick,u_wide,u_gloss,u_bits;
float run(float i,float lag){ vec3 h=hash3(i*3.1+5.); float k=max(t-lag-h.x*.05,0.); float y=k*(1.1+.75*h.y)+k*k*(2.6+1.3*h.z); return y; }
// under 0 is inside the sauce that has come this far
float pour(vec2 p,float lag){ float w=.20*u_wide,g=p.x/w; float i0=floor(g); float s=1e3; 
  for(int j=-2;j<=2;j++){ float i=i0+float(j); vec3 h=hash3(i*7.3+1.); float cx=(i+.5+(h.x-.5)*.5)*w,y=1.22-run(i,lag),r=w*(.27+.20*h.y); float yy=max(p.y-y,0.); float neck=1.-.26*ss(0.,.5,yy)*(1.-ss(.5,1.1,yy)); float d=p.y>y?abs(p.x-cx)-r*neck:length(vec2(p.x-cx,p.y-y))-r; s=smin(s,d,w*.34); }
  // the body of it, above all the drips
  float k=max(t-lag,0.); float base=1.21-k*1.0-k*k*3.0; return smin(s,base-p.y,.20); }
// where the last of it has gone by: no drips here, only a slow wave
float tail(vec2 p,float lag){ float k=max(t-lag,0.); float y=1.40-k*1.25-k*k*3.3+.055*sin(p.x*3.3/u_wide+1.)+.035*sin(p.x*7.9/u_wide+T*.8)+.10*(vn(vec2(p.x*2.2/u_wide,4.))-.5); return (y-p.y)*.92; }
void main(){ vec2 p=start(); float px=1.4/u_size.y; float gap=.17*u_thick; float a=pour(p,0.),b=tail(p,gap); vec3 c=Was(p); c*=1.-.30*ss(.10,-.02,pour(p+vec2(.012,.045),0.))*ss(-px,px,a);
  // it stands up from the page: round at both of its edges
  float E=.004,H=.085; float h0=min(-a,b); vec2 e=vec2(E,0.); 
  float hx_=min(-pour(p+e.xy,0.),tail(p+e.xy,gap)),hy=min(-pour(p+e.yx,0.),tail(p+e.yx,gap)); float k=sat(h0/H); vec2 g=vec2(hx_-h0,hy-h0)/E; float slope=(1.-k)*(1.-k); vec3 n=normalize(vec3(-g*slope*1.25,.75));
  vec3 L=normalize(vec3(-.45,.7,.6)); float df=.58+.52*max(dot(n,L),0.); vec3 r=reflect(vec3(0.,0.,-1.),n); vec3 k0=u_sauce*df; k0+=u_sauce*u_sauce*.16*(1.-k); 
  // sprinkles ride along with the sauce
  if(u_bits>0.){ vec2 q=vec2(p.x,p.y+2.3*t*t+.9*t)/.105,i=floor(q); vec3 h=hash3(dot(i,vec2(1.,57.))+3.); if(h.x<.36*u_bits){ vec2 f=fract(q)-.5-(h.yz-.5)*.35; f=rot(h.z*TAU)*f; float d=length(vec2(max(abs(f.x)-.19,0.),f.y))-.082; float pp=px/.105; vec3 col=h.y<.25?vec3(1.,.82,.25):h.y<.5?vec3(.35,.85,.80):h.y<.75?vec3(1.,.97,.92):vec3(.50,.45,1.); float in_=ss(.25,.7,k); k0*=1.-.28*ss(.10,-.02,length(vec2(max(abs(f.x-.03)-.19,0.),f.y+.05))-.08)*in_; col*=.82+.35*ss(-.08,.08,f.y); k0=mix(k0,col,ss(pp,-pp,d)*in_); } }
  float win=ss(.04,-.04,max(abs(r.x+.45)-.22,abs(r.y-.62)-.16)); k0+=(win*.75+pow(max(dot(r,L),0.),26.)*.5+.16*pow(1.-n.z,2.)*sat(n.y+.3))*u_gloss; 
  vec3 under=Next(p); under*=1.-.30*exp(-max(-b,0.)*15.)*step(b,0.); c=mix(c,k0,ss(px,-px,a)); c=mix(c,under,ss(px,-px,b)); o=vec4(c,1.); }`;

export default define({
  id: "sundae",
  name: "Sundae",
  line: "Strawberry sauce runs down the page, sprinkles and all. Night is the flavour underneath.",
  seconds: 2.7,
  controls: {
    sauce: { label: "Flavour", type: "color", value: "#f2386b" },
    thick: { label: "Helping", min: 0.5, max: 1.6, step: 0.05, value: 1 },
    wide: { label: "Drip width", min: 0.6, max: 2, step: 0.05, value: 1 },
    gloss: { label: "Gloss", min: 0, max: 2, step: 0.05, value: 1 },
    bits: { label: "Sprinkles", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sauce: hex(opts.sauce), u_thick: opts.thick, u_wide: opts.wide, u_gloss: opts.gloss, u_bits: opts.bits });
    full.draw();
    return { bloom: 0.12 };
  },
});
