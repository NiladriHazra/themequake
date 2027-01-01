import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// warm syrup, poured along the top edge. it is clear where it is thin and deep where it is thick, and it bends the page under it
const body = `uniform vec3 u_sauce; uniform float u_thick,u_wide,u_gloss,u_clear;
float run(float i,float lag){ vec3 h=hash3(i*3.1+5.); float k=max(t-lag-h.x*.09,0.); return k*(.75+.95*h.y*h.y)+k*k*(2.2+1.9*h.z); }
// under 0 is inside the syrup that has come this far: a few fat runs, thin ones between, each with its weight at the tip
float pour(vec2 p){ float w=.155*u_wide,g=p.x/w,i0=floor(g),s=1e3;
  for(int j=-2;j<=2;j++){ float i=i0+float(j); vec3 h=hash3(i*7.3+1.); float cx=(i+.5+(h.x-.5)*.6)*w+.012*sin(p.y*4.+h.y*9.),y=1.20-run(i,0.),r=w*(.15+.30*h.y*h.y+.05*h.z); float yy=p.y-y; float neck=mix(1.,.56+.25*ss(.25,.9,yy),ss(0.,.16,yy)); float d=yy>0.?abs(p.x-cx)-r*neck:length(vec2(p.x-cx,yy*.86))-r; s=smin(s,d,w*.30); }
  float k=t; return smin(s,1.20-k*.62-k*k*2.7-p.y,.22*u_wide); }
// the end of it. it lets go in long threads
float tail(vec2 p){ float k=max(t-.20*u_thick,0.); float x=p.x/u_wide; float th=vn(vec2(x*4.1,2.))*.72+vn(vec2(x*8.3,8.))*.28; float y=1.36-k*1.05-k*k*3.15+.07*sin(x*2.7+1.)-.30*pow(th,2.2)*ss(0.,.3,k); return (y-p.y)*.55; }
float high(vec2 p){ float a=-pour(p),b=tail(p); float in1=min(a,b); float R=.072; float k=sat(a/R),q=sat(b/.16); float h=R*sqrt(max(1.-(1.-k)*(1.-k),0.))*sqrt(max(1.-(1.-q)*(1.-q),0.)); 
  // the body of it runs in slow folds
  float f=p.y+1.1*t+1.7*t*t; vec2 m=vec2(p.x*2.6/u_wide+.35*vn(vec2(p.x*3.,f*1.1)),f*.95); float fold=sin(f*15.+2.6*vn(vec2(p.x*2.4,f*.9))+sin(p.x*3.1)*1.3)*.5+.5; fold=fold*.34+vn(m*1.7)*.8; return h*(1.+.80*(fold-.5)*ss(.25,1.,k)); }
vec3 room(vec3 r){ float y=r.y; vec3 c=mix(vec3(.03),vec3(.20,.19,.20),ss(-.6,.3,y)); c+=vec3(2.6,2.5,2.4)*ss(.17,.11,abs(r.x+.36+.10*y))*ss(.14,.30,y)*ss(.92,.80,y); c+=vec3(.8,.86,1.)*ss(.07,.03,abs(r.x-.56))*ss(-.2,.2,y); return c; }
void main(){ vec2 p=start(); float px=1.5/u_size.y,a=pour(p),b=tail(p); vec2 sh=p+vec2(-.014,.034);
  vec3 old=Was(p),nw=Next(p); float gone=ss(px,-px,b); float cov=ss(px,-px,a)*(1.-gone); vec3 c=mix(old,nw,gone);
  // its shade falls on both pages
  float drop=ss(.030,-.012,pour(sh))*ss(-.02,.02,tail(sh)); c*=1.-.34*drop*(1.-cov);
  if(cov>0.){ float e=.004,h0=high(p); vec2 g=vec2(high(p+vec2(e,0.))-high(p-vec2(e,0.)),high(p+vec2(0.,e))-high(p-vec2(0.,e)))/(2.*e); vec3 n=normalize(vec3(-g*1.15,1.));
    vec2 bend=-n.xy*h0*1.9; vec3 under=mix(Was(p+bend),Next(p+bend),ss(.22,.03,b));
    // light is swallowed on the way down and back: the red goes last
    float deep=h0*u_thick*mix(60.,11.,u_clear); vec3 soak=pow(max(u_sauce,vec3(.012)),vec3(deep*.55)); vec3 glow=u_sauce*(.20+.55*max(dot(n,normalize(vec3(-.4,.65,.65))),0.)); float body_=1.-exp(-deep*.85); vec3 q=mix(under*soak,glow,body_*.72);
    // light gathers at the far rim, as it does in a jar
    q+=u_sauce*sat(dot(n.xy,vec2(.42,-.72)))*.75*exp(-h0*14.);
    vec3 v=normalize(vec3(p*.25,-1.)),r=reflect(v,n); float fr=.045+.955*pow(1.-sat(-dot(v,n)),5.); q+=room(r)*(fr*1.5+.13)*u_gloss; vec3 L=normalize(vec3(-.45,.7,.6)); q+=pow(max(dot(r,L),0.),140.)*1.3*u_gloss;
    c=mix(c,q,cov); } o=vec4(c,1.); }`;

export default define({
  id: "sundae",
  name: "Sundae",
  line: "Warm honey runs down the page, clear at its edges and deep where it gathers.",
  seconds: 3,
  controls: {
    sauce: { label: "Flavour", type: "color", value: "#f2960c" },
    thick: { label: "Helping", min: 0.5, max: 1.6, step: 0.05, value: 1 },
    wide: { label: "Drip width", min: 0.6, max: 2, step: 0.05, value: 1 },
    clear: { label: "Clearness", min: 0, max: 1, step: 0.05, value: 0.75 },
    gloss: { label: "Gloss", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sauce: hex(opts.sauce), u_thick: opts.thick, u_wide: opts.wide, u_gloss: opts.gloss, u_clear: opts.clear });
    full.draw();
    return { bloom: 0.16 };
  },
});
