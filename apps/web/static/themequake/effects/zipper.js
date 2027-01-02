import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// two rows of teeth and a slider. above it the page has come apart, below it the teeth are still holding
const body = `uniform vec3 u_metal; uniform float u_teeth,u_sh,u_at,u_big,u_wide,u_fold,u_tape,u_shine,u_swing;
float box(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float ease(float k){ k=sat(k); return k*k*(3.-2.*k); }
vec3 met(vec3 c,float n){ float a=.5+.5*n; return c*(.28+.85*a)+vec3(1.,.97,.9)*pow(a,9.)*.55*u_shine; }
void main(){ vec2 p=start(); float X=p.x-u_at; float px=2./u_size.y; float z=min(1.,.55+asp*.35); float live=ss(0.,.09,t); float e=sat((t-.07)/.70); e=mix(e,ease(e),.75); float more=.3*max(u_big-1.,0.); float ys=1.20+more-(2.75+more)*e; float apart=sat((t-.58)/.40); apart=apart*apart*(asp+.35+abs(u_at)); float dy=max(p.y-ys,0.); float soft=dy*dy/(dy+.22); float w=(.52*u_wide*soft*min(1.,.4+asp*.45)+apart*ss(-.05,.5,p.y-ys+.25)); w=max(w,0.); float side=X<0.?-1.:1.; float ed=abs(X)-w; 
  // the lining: the other theme, in the shadow of the two halves
  vec3 under=Next(p); float deep=exp(-max(-ed,0.)*7.)*.62*u_sh+.10*ss(.9,.2,t); under*=1.-min(deep,.9)*ss(1.02,.86,t)*step(.0001,w); 
  // the cloth swings back as it opens, so it gathers and folds a little near the edge
  float pull=w/(1.+2.2*max(ed,0.))*1.; vec2 q=vec2(side*(abs(X)-w)+u_at,p.y); q.y+=.10*w*exp(-max(ed,0.)*2.2); vec3 cloth=Was(q); float fold=sin((ed-.25*dy)*13.)*exp(-ed*2.4)*min(w*2.2,1.); cloth*=1.+.16*u_fold*fold*live; cloth*=1.-.34*exp(-max(ed-.055*z,0.)*26.)*live; 
  // the tape and its teeth
  float tape=.050*u_tape*z*live; float in1=ss(-px,px,ed); vec3 tp=mix(cloth*.35,u_metal*.10+.03,.6)*(1.+.10*sin(p.y*240.)); cloth=mix(cloth,tp,ss(px,-px,ed-tape)); cloth=mix(cloth,cloth*.6,exp(-abs(ed-tape)*260.)*.7*live); vec3 c=mix(under,cloth,in1); 
  float P=.052*z/u_teeth; float yy=p.y/P+(side>0.?.5:0.); float f=(fract(yy)-.5)*P; float reach=.019*z; vec2 tq=vec2(abs(X)-w-.006*z,f); float td=box(tq,vec2(reach,P*.27),P*.13); float ton=ss(px,-px,td)*live; vec3 tc=met(u_metal,(f/(P*.27))*.75+.1); c*=1.-.45*ss(.016,-.004,box(tq-vec2(.002,-.010)*z,vec2(reach,P*.27),P*.13))*live; c=mix(c,tc,ton); 
  // the slider and its pull
  z*=u_big; vec2 s=vec2(X,p.y-ys)/z; float wd=mix(.052,.082,ss(-.075,.075,s.y)); float sd=box(s,vec2(wd,.082),.030); float ang=(.16*sin(T*13.)*(1.-e)+.05*sin(T*9.))*u_swing; vec2 h=turn(ang,s-vec2(0.,.01)); float tab=max(box(h+vec2(0.,.155),vec2(.034,.135),.030),-box(h+vec2(0.,.235),vec2(.016,.034),.016)); float shd=min(sd,tab); shd=min(box(s-vec2(.016,-.022),vec2(wd,.082),.030),box(h-vec2(.016,-.022)+vec2(0.,.155),vec2(.034,.135),.030)); c*=1.-.50*ss(.030,-.02,shd)*live; float fw=px/z; 
  float bev=exp(min(sd,0.)*70.); vec3 sc=met(u_metal,.30*sin(s.x*26.+.6)+.25+bev*(s.y>0.?.55:-.6)); sc=mix(sc,sc*.55,ss(fw,-fw,abs(box(s-vec2(0.,.0),vec2(.018,.050),.018))-.003)); c=mix(c,sc,ss(fw,-fw,sd)); float bt=exp(min(tab,0.)*90.); vec3 tcx=met(u_metal*1.04,.35*sin(h.x*40.+1.)+.22+bt*(h.x<0.?.55:-.55)); c=mix(c,tcx,ss(fw,-fw,tab)); o=vec4(mix(Was(p),c,ss(0.,.02,t)),1.); }`;

export default define({
  id: "zipper",
  name: "Zipper",
  line: "A zip runs down the middle of the page and it falls open on the other theme.",
  seconds: 2.0,
  moments: [[0, "Unzips"], [0.55, "Falls open"], [0.85, "New theme"]],
  controls: {
    metal: { group: "Zip", label: "Metal", hint: "The colour of the teeth and the slider.", at: 0.45, near: 2, eye: [0.5, 0.45], type: "color", value: "#d9b25f" },
    teeth: { group: "Zip", label: "Teeth", hint: "How fine the teeth are.", at: 0.45, near: 2, eye: [0.5, 0.45], ends: ["Few big ones", "Many small ones"], min: 0.6, max: 1.8, step: 0.05, value: 1 },
    shine: { group: "Zip", label: "Polish", hint: "How much the metal shines.", at: 0.45, near: 2.6, eye: [0.5, 0.66], ends: ["Dull", "New"], min: 0, max: 2.5, step: 0.05, value: 1 },
    size: { group: "Zip", label: "Slider size", hint: "How big the slider and its tab are.", at: 0.45, near: 1.3, eye: [0.5, 0.5], ends: ["Small", "Big"], min: 0.6, max: 1.8, step: 0.05, value: 1 },
    swing: { group: "Zip", label: "Swinging tab", hint: "How much the tab swings on its way down.", at: 0.28, near: 2, eye: [0.5, 0.35], move: [0.18, 0.34], ends: ["Hangs still", "Swings wildly"], min: 0, max: 4, step: 0.1, value: 1 },
    place: { group: "Zip", label: "Position", hint: "Where on your page the zip runs.", at: 0.45, ends: ["Left", "Right"], min: -0.8, max: 0.8, step: 0.05, value: 0 },
    wide: { group: "Cloth", label: "Opening", hint: "How far the two sides stand apart behind the slider.", at: 0.5, ends: ["Narrow", "Wide open"], min: 0.3, max: 2, step: 0.05, value: 1 },
    folds: { group: "Cloth", label: "Folds", hint: "How deeply the cloth gathers along the zip.", at: 0.55, near: 1.5, eye: [0.4, 0.3], ends: ["Smooth", "Gathered"], min: 0, max: 4, step: 0.1, value: 1 },
    tape: { group: "Cloth", label: "Tape width", hint: "How wide the dark band along the teeth is.", at: 0.45, near: 1.6, eye: [0.5, 0.4], ends: ["None", "A wide band"], min: 0, max: 3, step: 0.05, value: 1 },
    lining: { group: "Cloth", label: "Shadow", hint: "The shade the cloth throws on the page underneath.", at: 0.5, ends: ["None", "Deep"], min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_teeth: opts.teeth, u_sh: opts.lining, u_at: (opts.place * w) / h, u_big: opts.size, u_wide: opts.wide, u_fold: opts.folds, u_tape: opts.tape, u_shine: opts.shine, u_swing: opts.swing });
    full.draw();
  },
});
