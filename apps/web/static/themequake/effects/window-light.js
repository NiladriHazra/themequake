import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a quiet room. the sun goes round outside, its window slides over the page and leans, and the last light is the other theme
const body = `uniform vec3 u_sun,u_moon; uniform float u_panes,u_soft;
vec2 ss2(vec2 a,vec2 b,vec2 x){ return smoothstep(a,b,x); }
float box(vec2 q,vec2 b,float s){ vec2 d=ss2(b+s,b-s,abs(q)); return d.x*d.y; }
// the light that falls through the window, k is how far round the sun has gone
float window(vec2 p,float k,float far){ float lean=mix(-.95,.95,k); vec2 q=p-vec2(mix(-1.25,1.25,k)*(asp+.15),.06-.20*sin(k*PI)); q.x+=q.y*lean; q.y+=q.x*.06; float tall=mix(.92,.74,sin(k*PI)),wide=mix(1.05,.70,sin(k*PI))*min(asp,1.25);
  float s=(.014+.030*abs(k-.5)*2.)*u_soft*far; vec2 b=vec2(wide,tall); float l=box(q,b,s); float n=u_panes*2.; vec2 cell=vec2(b.x*2./n,b.y*2./3.); vec2 g=q+b; vec2 d=abs(g-cell*floor(g/cell+.5)); float bar=.020; vec2 m=ss2(vec2(bar-s),vec2(bar+s),d); 
  // a branch outside, always moving a little
  vec2 lp=q*2.3+vec2(.25*sin(T*1.3+q.y*2.),.10*sin(T*1.9)); float leaf=ss(.50,.66,fbm(lp*1.5+7.)+.16*q.x/wide+.10*q.y); return l*m.x*m.y*(1.-.62*leaf); }
void main(){ vec2 p=start(); float in1=ss(0.,.26,t),out1=ss(1.,.72,t),room=in1*out1; float way=O.x>0.?1.:-1.; vec2 q=vec2(p.x*-way,p.y); float k=ss(-.10,1.10,t); 
  float a=window(q,k,1.),b=window(q+vec2(.012,-.02),k,3.6); float l=mix(a,b,.28); float night=ss(.42,.62,t); 
  vec3 was=Was(p),nxt=Next(p); vec3 page=mix(was,nxt,ss(.36,.66,t+.05*q.x/asp)); 
  // late sun is redder than noon
  float low=abs(k-.5)*2.; vec3 sun=mix(u_sun,u_sun*vec3(1.05,.70,.42),low*low); vec3 light=mix(sun,u_moon*.92,ss(.56,.86,t)); vec3 shade=mix(vec3(.40,.42,.50),vec3(.30,.34,.46),night);
  vec3 on=page*shade+page*light*l*.98; on+=light*l*(.045+.05*night); float dust=ss(.985,1.,vn(p*70.+vec2(T*.9,T*.5)))*b; on+=light*dust*.35; vec3 c=mix(page,on,room); o=vec4(c,1.); }`;

export default define({
  id: "window-light",
  name: "Window Light",
  line: "The light from a window crosses the page as if a whole day passed.",
  seconds: 2.6,
  controls: {
    sun: { label: "Sun", type: "color", value: "#ffcf8a" },
    moon: { label: "Moon", type: "color", value: "#a9c2ff" },
    panes: { label: "Panes", min: 1, max: 4, step: 1, value: 2 },
    soft: { label: "Softness", min: 0.3, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sun: hex(opts.sun), u_moon: hex(opts.moon), u_panes: opts.panes, u_soft: opts.soft });
    full.draw();
  },
});
