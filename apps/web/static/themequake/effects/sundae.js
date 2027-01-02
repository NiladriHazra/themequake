import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// warm syrup, poured along the top edge. it is clear where it is thin and deep where it is thick, and it bends the page under it
const body = `uniform vec3 u_sauce; uniform float u_thick,u_wide,u_gloss,u_clear,u_many,u_odd,u_cling,u_rim,u_bend,u_shade;
// one row of runs. no two have the same weight: some race, some hang, some thin out until the drop lets go
float lanes(vec2 p,float w,float seed,float fat,float some){ float g=p.x/w,i0=floor(g),s=1e3;
  for(int j=-1;j<=1;j++){ float i=i0+float(j); vec3 h=hash3(i*7.3+seed),v=hash3(i*3.1+seed*1.7+5.); if(h.z>some*u_many) continue; float k=max(t-v.x*.10,0.); float far=k*(.62+.95*u_odd*v.y*v.y)+k*k*(2.1+3.6*u_odd*v.z*v.z); float y=1.15-far,r=w*fat*(.52+.65*h.y*h.y);
    float cx=(i+.5+(h.x-.5)*.55)*w+.016*sin(p.y*3.3+h.y*9.); float yy=p.y-y,len=max(far-(t*.36+t*t*2.35),0.); float slim=ss(.15,.75,len); float neck=mix(1.,mix(.82,.44+.18*h.x,slim),ss(0.,.17,yy)); 
    // the heaviest let go of a drop
    if(v.z>.70&&len>.30){ float cut=ss(.30,.52,len); neck=mix(neck,neck*ss(.0,.20,abs(yy-.26))-.55*ss(.09,.0,abs(yy-.26)),cut); }
    float d=yy>0.?abs(p.x-cx)-r*neck:length(vec2(p.x-cx,yy*.84))-r; s=smin(s,d,w*.16); } return s; }
// under 0 is inside the honey that has come this far
float pour(vec2 p){ float s=lanes(p,.34*u_wide,1.,.29,.86); s=smin(s,lanes(p+vec2(.11,0.),.155*u_wide,23.,.25,.60),.035); float edge=1.15-t*.36-t*t*2.35+.05*sin(p.x*2.3/u_wide+2.)+.035*sin(p.x*5.1/u_wide); return smin(s,edge-p.y,.20*u_wide); }
// the end of it. it thins out and clings before it lets go
float tail(vec2 p){ float k=max(t-.20*u_thick,0.)*.8/(1.-.20*u_thick); float x=p.x/u_wide; float th=vn(vec2(x*2.6,2.))*.75+vn(vec2(x*6.1,8.))*.25; float y=1.44-k*.98-k*k*2.98+.07*sin(x*2.7+1.)-.22*u_cling*th*ss(0.,.3,k); float run=vn(vec2(x*8.5+.5*vn(vec2(x*2.,p.y*2.)),3.)); y+=(.20*pow(run,2.)-.05+.035*(vn(vec2(x*19.,p.y*3.))-.5))*u_cling*ss(0.,.25,k); return (y-p.y)*.7; }
float high(vec2 p){ float a=-pour(p),b=tail(p); float in1=min(a,b); float R=.072; float k=sat(a/R),q=mix(.16*ss(-.012,.004,b),1.,ss(-.005,.20,b)); float h=R*sqrt(max(1.-(1.-k)*(1.-k),0.))*q; 
  // the body of it runs in slow folds
  float f=p.y+1.1*t+1.7*t*t; vec2 m=vec2(p.x*2.6/u_wide+.35*vn(vec2(p.x*3.,f*1.1)),f*.95); float fold=sin(f*15.+2.6*vn(vec2(p.x*2.4,f*.9))+sin(p.x*3.1)*1.3)*.5+.5; fold=fold*.20+vn(m*1.3)*.7+.08; return h*(1.+.55*(fold-.5)*ss(.25,1.,k)); }
vec3 room(vec3 r){ float y=r.y; vec3 c=mix(vec3(.03),vec3(.20,.19,.20),ss(-.6,.3,y)); c+=vec3(1.5,1.42,1.3)*ss(.26,.04,abs(r.x+.36+.10*y))*ss(.05,.42,y)*ss(.98,.62,y); c+=vec3(.6,.62,.66)*ss(.12,.0,abs(r.x-.56))*ss(-.2,.2,y); return c; }
void main(){ vec2 p=start(); float px=1.5/u_size.y,a=pour(p),b=tail(p); vec2 sh=p+vec2(-.014,.034);
  vec3 old=Was(p),nw=Next(p); float gone=ss(.02,-.09,b); float cov=ss(px,-px,a)*ss(-.014,-.004,b); vec3 c=mix(old,nw,step(b,.02));
  // its shade falls on both pages
  float drop=ss(.030,-.012,pour(sh))*ss(-.02,.02,tail(sh)); c*=1.-.34*u_shade*drop*(1.-cov);
  if(cov>0.){ float e=.004,h0=high(p); vec2 g=vec2(high(p+vec2(e,0.))-high(p-vec2(e,0.)),high(p+vec2(0.,e))-high(p-vec2(0.,e)))/(2.*e); vec3 n=normalize(vec3(-g*1.15,1.));
    float edge=ss(.0,.10,b); vec2 bend=-n.xy*h0*1.15*u_bend; vec3 under=mix(Was(p+bend),Next(p+bend),ss(.40,.12,b));
    // light is swallowed on the way down and back: the red goes last
    float deep=h0*u_thick*mix(60.,5.,u_clear); vec3 soak=pow(max(u_sauce,vec3(.012)),vec3(deep*.55)); vec3 glow=u_sauce*(.20+.55*max(dot(n,normalize(vec3(-.4,.65,.65))),0.)); float body_=1.-exp(-deep*.85); vec3 q=mix(under*soak,glow,body_*.62);
    // light gathers at the far rim, as it does in a jar
    q+=u_sauce*sat(dot(n.xy,vec2(.42,-.72)))*.62*u_rim*exp(-h0*14.)*(.35+.65*edge);
    vec3 v=normalize(vec3(p*.25,-1.)),r=reflect(v,n); float fr=.045+.955*pow(1.-sat(-dot(v,n)),5.); q+=min(room(r)*(fr*.9+.045),vec3(.55))*mix(vec3(1.),u_sauce*1.3,.35)*u_gloss*edge; vec3 L=normalize(vec3(-.45,.7,.6)); q+=pow(max(dot(r,L),0.),220.)*.8*u_gloss*edge;
    c=mix(c,q,cov); } o=vec4(c,1.); }`;

export default define({
  id: "sundae",
  name: "Sundae",
  line: "Warm honey runs down the page, clear at its edges and deep where it gathers.",
  seconds: 3,
  moments: [[0, "Pours"], [0.45, "Covers the page"], [0.68, "Runs off"]],
  controls: {
    sauce: { group: "Honey", label: "Flavour", hint: "The colour of the sauce. Try chocolate brown or mint.", at: 0.56, type: "color", value: "#f58a0c" },
    clear: { group: "Honey", label: "Clearness", hint: "How well you see your page through it.", at: 0.56, ends: ["Like caramel", "Like honey"], unit: "%", min: 0, max: 1, step: 0.05, value: 0.85 },
    thick: { group: "Honey", label: "Helping", hint: "How much is poured, and how long it covers the page.", at: 0.56, ends: ["A spoonful", "Too much"], min: 0.5, max: 1.6, step: 0.05, value: 1 },
    gloss: { group: "Honey", label: "Gloss", hint: "How brightly the window shines in it.", at: 0.5, near: 2.2, eye: [0.25, 0.2], ends: ["Dull", "Wet"], min: 0, max: 2, step: 0.05, value: 1 },
    wide: { group: "Drips", label: "Drip width", hint: "How wide each drip is.", at: 0.5, ends: ["Thin", "Fat"], min: 0.6, max: 2, step: 0.05, value: 1, unit: "×" },
    many: { group: "Drips", label: "Drips", hint: "How many drips run ahead of the rest.", at: 0.5, ends: ["None", "All along the edge"], unit: "%", min: 0, max: 1.15, step: 0.05, value: 1 },
    odd: { group: "Drips", label: "Uneven", hint: "Whether the drips run level or race each other.", at: 0.52, ends: ["Side by side", "Racing"], min: 0, max: 1.8, step: 0.05, value: 1 },
    cling: { group: "Drips", label: "Ragged end", hint: "How unevenly the last of it leaves the page.", at: 0.62, ends: ["A clean edge", "In tongues"], min: 0, max: 3, step: 0.05, value: 1 },
    rim: { group: "Light", label: "Glowing edges", hint: "The light that gathers in the edge of each drip.", at: 0.56, near: 1.8, ends: ["None", "Glowing"], min: 0, max: 2.5, step: 0.05, value: 1 },
    bend: { group: "Light", label: "Bends the page", hint: "How much the sauce bends what is under it.", at: 0.5, near: 3, eye: [0.72, 0.24], ends: ["Flat", "Like a lens"], min: 0, max: 3, step: 0.05, value: 1 },
    shade: { group: "Light", label: "Shadow", hint: "The shade it throws on your page.", at: 0.5, near: 1.5, ends: ["None", "Deep"], min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sauce: hex(opts.sauce), u_thick: opts.thick, u_wide: opts.wide, u_gloss: opts.gloss, u_clear: opts.clear, u_many: opts.many, u_odd: opts.odd, u_cling: opts.cling, u_rim: opts.rim, u_bend: opts.bend, u_shade: opts.shade });
    full.draw();
    return { bloom: 0.16 };
  },
});
