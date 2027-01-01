import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// an old engraved star map. the rings are drawn first, then the stars come out from the button and lines run from each one to the next
const body = `uniform vec3 u_sky,u_line,u_gold; uniform float u_cell,u_far;
vec2 star(vec2 g){ return (g+.5+(hash2(g+2.)-.5)*.74)*u_cell; }
float seg(vec2 p,vec2 a,vec2 b,float k,float w){ vec2 d=b-a; float L=length(d); d/=L; float x=dot(p-a,d); float y=abs(dot(p-a,vec2(-d.y,d.x))); float s=.030; float e=s+(L-2.*s)*k; return ss(w*1.9,w*.5,y)*ss(s-.002,s,x)*ss(e+.002,e,x)*step(.001,k); }
void main(){ vec2 p=start(); float px=2./u_size.y; float r=length(p-O)/u_far; float fill=ss(0.,.22,t-r*.24-.10*(fbm4(p*2.)-.4)); float clear=ss(0.,.20,t-.70-r*.12); float slow=.10*(t-.5); vec2 C0=vec2(-asp*.10,-.20); vec2 q=turn(slow,p-C0);
  vec3 c=mix(Was(p),Next(p),ss(.45,.60,t)); float l=dot(c,vec3(.3,.59,.11)); float milk=fbm4(vec2(dot(q,vec2(.8,.6))*1.6,dot(q,vec2(-.6,.8))*3.4)+5.); float band=exp(-pow(dot(q,vec2(-.6,.8))*1.5-.2,2.)); vec3 sky=u_sky*(.55+.75*(1.-r*.6))+u_sky*1.5*band*milk*milk+vec3(.05,.03,.09)*band*milk; sky*=.90+.20*vn(p*240.);
  // rings and hours
  float R=length(q); float draw=ss(0.,.34,t-.10); float an=atan(q.y,q.x)/TAU+.5; float rg=0.; for(int i=1;i<6;i++){ float x=abs(R-float(i)*.36); rg=max(rg,ss(px*1.3,0.,x-.0004)*step(fract(an+float(i)*.21),draw*1.01)*(i==3?1.:.55)); } float hr=abs(fract(an*24.)-.5)/24.*TAU*R; hr=(.5/24.*TAU*R-hr); rg=max(rg,ss(px*1.2,0.,hr)*.34*ss(.30,.36,R)*ss(0.,.02,draw*2.3-R)); float tk=abs(fract(an*144.)-.5); rg=max(rg,ss(.34,.44,tk)*ss(px,-px,abs(R-1.095)-.014)*.6*step(an,draw*1.01)); sky+=u_line*rg*.30;
  vec2 g=floor(q/u_cell); float ln=0.,lit=0.; vec3 st=vec3(0.); 
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 id=g+vec2(x,y); vec2 s=star(id); float h=hash(id+5.); float when=.20+.26*length(turn(-slow,s)+C0-O)/u_far; float on=ss(0.,.05,t-when); float d=length(q-s); float big=mix(.0028,.0075,h*h*h); float tw=1.+.25*sin(T*7.+h*50.); vec3 col=mix(vec3(.85,.92,1.),u_gold,step(.45,hash(id+7.)));
    float pop=1.+2.2*exp(-max(t-when,0.)*26.); st+=col*on*(ss(big+px,big-px,d)*1.25+.00036*pop*tw*(1.+5.*h*h)/(d*d+.0006)*ss(u_cell*.85,0.,d)*.42); vec2 v=abs(q-s); st+=col*on*step(.72,h)*exp(-min(v.x,v.y)*620.)*exp(-max(v.x,v.y)*46.)*.9*tw;
    // one line on, to the right or up, unless this star ends its figure
    float w=.0016+px*.25; if(h<.80){ vec2 to=id+(hash(id+11.)<.55?vec2(1.,0.):vec2(hash(id+12.)<.5?0.:1.,1.)); ln=max(ln,seg(q,s,star(to),ss(0.,.10,t-when-.05),w)); } }
  for(int k=0;k<7;k++){ vec2 id=g+(k==0?vec2(-2.,0.):k==1?vec2(-2.,-1.):k==2?vec2(-1.,-2.):k==3?vec2(0.,-2.):k==4?vec2(-2.,1.):k==5?vec2(1.,-2.):vec2(-2.,-2.)); float h=hash(id+5.); if(h>=.80) continue; vec2 s=star(id); vec2 to=id+(hash(id+11.)<.55?vec2(1.,0.):vec2(hash(id+12.)<.5?0.:1.,1.)); float when=.20+.26*length(turn(-slow,s)+C0-O)/u_far; ln=max(ln,seg(q,s,star(to),ss(0.,.10,t-when-.05),.0016+px*.25)); }
  sky+=u_line*ln*.62; vec2 sg=q*26.; vec2 si=floor(sg); float sm=step(.80,hash(si+31.)); sky+=vec3(.8,.9,1.)*sm*ss(.10,.0,length(fract(sg)-.2-.6*hash2(si)))*.55; sky+=st; 
  float over=fill*(1.-clear); c=mix(c,sky,over); c+=u_gold*fill*(1.-fill)*.35*over; c+=(st*.5+u_line*ln*.25)*clear*(1.-clear)*1.2; o=vec4(c,1.); }`;

export default define({
  id: "star-chart",
  name: "Star Chart",
  line: "Points of the page light up, lines join them, and the sky fills in around them.",
  seconds: 2.6,
  controls: {
    sky: { label: "Sky", type: "color", value: "#0c1a3f" },
    line: { label: "Lines", type: "color", value: "#cfe0ff" },
    gold: { label: "Stars", type: "color", value: "#ffe6a8" },
    size: { label: "Scale", min: 0.6, max: 1.8, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_sky: hex(opts.sky), u_line: hex(opts.line), u_gold: hex(opts.gold), u_cell: 0.3 * opts.size, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.25 };
  },
});
