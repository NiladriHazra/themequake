import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// soft blobs that pull towards each other before they touch. the lamp is under the page, so they are brightest along the bottom
const body = `uniform vec3 u_wax,u_lamp; uniform float u_big;
void main(){ vec2 p=start(); float k=ss(0.,.20,t)*ss(1.,.84,t); float m=0.; vec2 g=vec2(0.); float W=max(asp,.6);
  for(int i=0;i<13;i++){ float n=float(i); vec2 h=hash2(vec2(n*1.7,5.)); float b=-.10+.50*hash(vec2(n,21.)); float a=sat((t-b)/(1.-b)); float y=-1.5+(2.5+1.0*h.y)*a*(.55+.45*a)+.05*sin(T*1.9+n); float x=(fract(n*.618+.12)*2.-1.)*W*.96+.13*sin(T*(.8+h.x)+n*3.); float r=u_big*(.17+.13*h.x)*(1.+1.5*ss(.56,1.05,t))*min(1.,.5+W*.35); vec2 d=p-vec2(x,y); d*=vec2(1.+.12*sin(T*2.+n),1.-.12*sin(T*2.+n)); float q=dot(d,d)+.0016; float f=r*r/q; f*=f; m+=f; g+=-4.*d*f/q; } 
  float pool=-1.30+.30*ss(.03,.25,t)+2.9*ss(.60,1.0,t)+.05*sin(p.x*3.+T*1.6)+.03*sin(p.x*7.-T*2.1); float pf=exp(min((pool-p.y)*9.,5.)); m+=pf*step(.0001,t); g+=vec2(0.,-9.)*pf*step((pool-p.y)*9.,5.); 
  float th=ss(1.,1.+length(g)*3./u_size.y+.0005,m); vec2 N=-g/max(length(g),1e-4); float e=sat((m-1.)/2.6); float fl=1.-sqrt(max(1.-(1.-e)*(1.-e),0.)); vec3 n=normalize(vec3(N*(.10+1.35*fl),.12+1.-fl*.95)); 
  // solid wax: lit through from the lamp below, with a soft skin that catches the room
  float up=ss(1.2,-1.2,p.y); float under=sat(-n.y*.55+.45); float rim=pow(1.-sat(n.z),2.2); vec3 deep=u_wax*vec3(.52,.30,.42); vec3 wax=mix(deep,u_wax,ss(.05,.7,under+.35*up)); wax=mix(wax,u_lamp*1.12,ss(.45,1.15,under+.45*up)*.85); wax+=u_wax*rim*.45+u_lamp*rim*up*.5; 
  vec3 r3=reflect(vec3(0.,0.,-1.),n); float win=ss(.05,-.05,max(abs(r3.x+.42)-.20,abs(r3.y-.60)-.15)); wax+=vec3(1.,.95,.9)*(win*.42+pow(sat(dot(n,normalize(vec3(-.35,.55,.9)))),60.)*.35); 
  // and as it cools it goes clear, and the page inside it is the other one
  float clear=ss(.50,.90,t+.10*n.z-.05); vec3 in1=Next(p-n.xy*.07*(1.-clear)); vec3 b2=mix(wax,in1*mix(vec3(1.),wax*.7+.45,.55*k),clear*.94+.06*ss(.93,1.,t)); b2+=(win*.25+rim*.18)*u_lamp*k*clear; 
  vec3 a=Was(p); float near=ss(.25,1.,m); a=mix(a,a*(.62+.25*wax)+u_lamp*.10*up,.75*k); a+=wax*near*near*.16*k; vec3 c=mix(a,b2,th); o=vec4(mix(c,Next(p),ss(.94,1.,t)),1.); }`;

export default define({
  id: "lava-lamp",
  name: "Lava Lamp",
  line: "Warm blobs float up through the page, run together, and leave the other theme.",
  seconds: 2.9,
  controls: {
    wax: { label: "Wax", type: "color", value: "#ff5a3c" },
    lamp: { label: "Lamp", type: "color", value: "#ffb04a" },
    size: { label: "Blobs", min: 0.6, max: 1.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_wax: hex(opts.wax), u_lamp: hex(opts.lamp), u_big: opts.size });
    full.draw();
    return { bloom: 0.15 };
  },
});
