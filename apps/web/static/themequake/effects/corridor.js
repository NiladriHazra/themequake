import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// every page has the next one hanging in the middle of it, a little turned. the last one is the other theme and it lands square
const body = `uniform float u_twist,u_frame,u_fog;
vec3 pic(bool nw,vec2 q,float l){ vec2 uv=clamp(toP(q)/u_size,.0005,.9995); return nw?textureLod(u_new,uv,l).rgb:textureLod(u_old,uv,l).rgb; }
float rect(vec2 q,vec2 b){ vec2 d=abs(q)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
void main(){ vec2 p=start(); float e=mix(t*t*(3.-2.*t),t*t*t*(t*(t*6.-15.)+10.),.5); const int N=3; float z=e*float(N); float s=.30; float tw=.16*u_twist; vec2 v=turn(-z*tw,p)*pow(s,z); float px=2./u_size.y; vec3 c=vec3(0.); vec2 B=vec2(asp,1.); 
  for(int i=0;i<=N+2;i++){ float n=float(i); float M=pow(s,n-z); if(M>9.&&i<N) continue; if(M<.004) break; int j=i; vec2 q=turn(n*tw,v)/pow(s,n); float open1=i==0?4.:(i==1?ss(.0,.55,z):1.); if(i>N) open1*=1.-ss(float(N)-1.9,float(N)-1.,z); float d=rect(q,B*open1); float lod=max(0.,-log2(max(M,1e-3))); float fw=px/M; 
    float gap=n-z; float fog=exp(-max(gap-.15,0.)*.34*u_fog); if(i>0&&open1>.001){ float sh=exp(-max(rect(q-vec2(.03,-.06),B*open1),0.)*6.); float near=ss(1.,.25,gap)*ss(0.,.3,z); c*=1.-(.55*sh+.42*near)*ss(0.,.3,z)*sat(gap+1.); } 
    if(open1<=.001) continue; float in1=i==0?1.:ss(fw,-fw,d); vec3 f=pic(i>=2,q,lod+2.6*ss(.15,.9,-gap)); float away=sat(abs(gap)*3.); float rim=u_frame*.022; f=mix(f,f*.35+vec3(.02),ss(-rim-fw,-rim+fw,d)*away*step(.001,rim)); float hi=exp(-abs(d+rim)*220.)*.5*away*step(.001,rim); f+=hi*vec3(1.,.95,.85)*.6; f*=mix(1.,fog,ss(0.,.3,gap)); c=mix(c,f,in1); }
  c=mix(t<.5?Was(p):Next(p),c,ss(0.,.02,t)*ss(1.,.95,t)); o=vec4(c,1.); }`;

export default define({
  id: "corridor",
  name: "Corridor",
  line: "A page hangs inside the page, and another inside that. You fly through to the last one.",
  seconds: 2.3,
  controls: {
    twist: { label: "Twist", min: -1.5, max: 1.5, step: 0.05, value: 1 },
    frame: { label: "Frame", min: 0, max: 2, step: 0.05, value: 1 },
    fog: { label: "Depth", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_twist: opts.twist, u_frame: opts.frame, u_fog: opts.fog });
    full.draw();
  },
});
