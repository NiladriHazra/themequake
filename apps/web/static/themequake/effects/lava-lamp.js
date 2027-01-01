import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// soft blobs that pull towards each other before they touch. the lamp is under the page, so they are brightest along the bottom
const body = `uniform vec3 u_wax,u_lamp; uniform float u_big;
void main(){ vec2 p=start(); float k=ss(0.,.16,t)*ss(1.,.80,t); float m=0.; vec2 g=vec2(0.); float W=max(asp,.6);
  for(int i=0;i<13;i++){ float n=float(i); vec2 h=hash2(vec2(n*1.7,5.)); float b=-.10+.50*hash(vec2(n,21.)); float a=sat((t-b)/(1.-b)); float y=-1.5+(2.5+1.0*h.y)*a*(.55+.45*a)+.05*sin(T*1.9+n); float x=(fract(n*.618+.12)*2.-1.)*W*.96+.13*sin(T*(.8+h.x)+n*3.); float r=u_big*(.17+.13*h.x)*(1.+1.5*ss(.50,1.,t))*min(1.,.5+W*.35); vec2 d=p-vec2(x,y); d*=vec2(1.+.12*sin(T*2.+n),1.-.12*sin(T*2.+n)); float q=dot(d,d)+.0016; float f=r*r/q; f*=f; m+=f; g+=-4.*d*f/q; } 
  float pool=-1.30+.30*ss(.03,.25,t)+2.9*ss(.56,.97,t)+.05*sin(p.x*3.+T*1.6)+.03*sin(p.x*7.-T*2.1); float pf=exp(min((pool-p.y)*9.,5.)); m+=pf*step(.0001,t); g+=vec2(0.,-9.)*pf*step((pool-p.y)*9.,5.); 
  float th=ss(1.,1.+length(g)*3./u_size.y+.0005,m); vec2 N=-g/max(length(g),1e-4); float body=1.-1./max(m,1.); float rim=1.-ss(0.,.62,body); vec2 q=p-N*rim*rim*.085; vec3 in1=Next(q); vec3 L=normalize(vec3(-.45,.55,.7)); vec3 n3=normalize(vec3(N*rim*1.5,1.)); float up=ss(1.1,-1.1,p.y); vec3 wax=mix(u_wax,u_lamp,up*.75); vec3 b2=mix(in1,in1*(wax*.75+.25),.55*k); b2=mix(b2,wax*(.55+.65*up),ss(0.,1.,rim)*.80*k); b2+=vec3(1.,.9,.8)*pow(sat(dot(n3,normalize(L+vec3(0.,0.,1.)))),46.)*.55*k*rim; b2+=u_lamp*pow(sat(-N.y),2.)*rim*.35*up*k; 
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
