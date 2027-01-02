import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a quiet room. the sun goes round outside and its window slides over the page. what lies in the light is always the light page: going dark, night follows its last edge, and going light, morning comes with its first
const body = `uniform vec3 u_sun,u_moon; uniform float u_panes,u_soft,u_big,u_rows,u_bars,u_slant,u_leaves,u_wind,u_dim,u_dust;
vec2 ss2(vec2 a,vec2 b,vec2 x){ return smoothstep(a,b,x); }
float box(vec2 q,vec2 b,float s){ vec2 d=ss2(b+s,b-s,abs(q)); return d.x*d.y; }
float wide(float k){ return mix(1.05,.70,sin(k*PI))*min(asp,1.25); }
// where a place is, seen from the middle of the light. the light comes in from past one side and leaves past the other
vec2 seen(vec2 p,float k){ float lean=mix(-.95,.95,k)*u_slant,go=asp+wide(k)*u_big+1.05*abs(lean)+.12; vec2 q=p-vec2(mix(-go,go,k),.06-.20*sin(k*PI)); q.x+=q.y*lean; q.y+=q.x*.06; return q; }
// the light that falls through the window, k is how far round the sun has gone
float window(vec2 p,float k,float far){ vec2 q=seen(p,k); float tall=mix(.98,.84,sin(k*PI)),wide=wide(k);
  float s=(.014+.030*abs(k-.5)*2.)*u_soft*far; vec2 b=vec2(wide,tall)*u_big; float l=box(q,b,s); float n=u_panes*2.; vec2 cell=vec2(b.x*2./n,b.y*2./u_rows); vec2 g=q+b; vec2 d=abs(g-cell*floor(g/cell+.5)); float bar=u_bars; vec2 m=ss2(vec2(bar-s),vec2(bar+s),d); 
  // a branch outside, always moving a little
  vec2 lp=q*2.3+vec2(.25*sin(T*1.3*u_wind+q.y*2.),.10*sin(T*1.9*u_wind)); float leaf=ss(.50,.66,fbm(lp*1.5+7.)+.16*q.x/wide+.10*q.y); return l*m.x*m.y*(1.-u_leaves*leaf); }
void main(){ vec2 p=start(); float room=ss(0.,.08,t)*ss(1.,.92,t); float way=O.x>0.?1.:-1.; vec2 q=vec2(p.x*-way,p.y); float k=mix(sat((t-.03)/.91),ss(.03,.94,t),.45); 
  float a=window(q,k,1.),b=window(q+vec2(.012,-.02),k,3.6); float l=mix(a,b,.28); float night=D>.5?ss(.42,.80,t):ss(.58,.20,t); 
  vec3 was=Was(p),nxt=Next(p); vec3 page; float gone,close; { vec2 at=seen(q,k); float e=wide(k)*u_big,blur=(.012+.03*abs(k-.5)*2.)*u_soft+.10*ss(.80,1.15,abs(at.y)/u_big); gone=D>.5?ss(-e+blur,-e-blur,at.x):ss(e+blur,e-blur,at.x); page=mix(was,nxt,gone); 
  // the room only darkens close round the light. ahead of it the page is untouched, and behind it the other one is already finished
  float off=abs(at.x)-e; bool behind=at.x>0.; close=off<0.?1.:pow(ss(behind?.26:.62,0.,off),1.5); } 
  // late sun is redder than noon
  float low=abs(k-.5)*2.; vec3 sun=mix(u_sun,u_sun*vec3(1.05,.70,.42),low*low); vec3 light=mix(sun,u_moon*.92,D>.5?ss(.60,.86,t):ss(.34,.10,t)); vec3 shade=mix(D>.5?vec3(.40,.42,.50):vec3(.66,.57,.50),vec3(.30,.34,.46),night); shade=mix(shade,vec3(.64,.68,.82),D>.5?gone:1.-gone); shade=max(mix(vec3(1.),shade,u_dim),0.);
  vec3 on=page*shade+page*light*l*.98; on+=light*l*(.045+.05*night); float dust=ss(.985-.022*max(u_dust-1.,0.),1.,vn(p*70.+vec2(T*.9,T*.5)))*b; on+=light*dust*.35*u_dust; vec3 c=mix(page,on,room*close); o=vec4(c,1.); }`;

export default define({
  id: "window-light",
  name: "Window Light",
  line: "The light from a window crosses the page as if a whole day passed.",
  seconds: 3,
  moments: [[0, "Morning"], [0.4, "Noon"], [0.57, "Evening"], [0.74, "Night"]],
  controls: {
    sun: { group: "Light", label: "Sunlight", hint: "The colour of the light by day.", at: 0.4, type: "color", value: "#ffcf8a" },
    moon: { group: "Light", label: "Moonlight", hint: "The colour of the light by night.", at: 0.73, type: "color", value: "#a9c2ff" },
    dim: { group: "Light", label: "Dark room", hint: "How dark the room gets around the light.", at: 0.45, ends: ["Stays bright", "Almost black"], min: 0, max: 1.3, step: 0.05, value: 1 },
    soft: { group: "Light", label: "Soft edges", hint: "How blurred the edges of the light are.", at: 0.42, near: 1.5, eye: [0.5, 0.5], ends: ["Sharp", "Hazy"], min: 0.3, max: 2.5, step: 0.05, value: 1 },
    dust: { group: "Light", label: "Dust", hint: "Specks that float through the light.", at: 0.45, near: 3, eye: [0.45, 0.5], ends: ["Clean air", "Dusty"], min: 0, max: 5, step: 0.1, value: 1 },
    size: { group: "Window", label: "Size", hint: "How big the window is on your page.", at: 0.45, ends: ["Small window", "Tall window"], min: 0.6, max: 1.5, step: 0.05, value: 1 },
    panes: { group: "Window", label: "Panes across", hint: "How many panes of glass sit side by side, in pairs.", at: 0.45, eye: [0.5, 0.5], near: 1.5, ends: ["2 across", "8 across"], unit: "pairs", min: 1, max: 4, step: 1, value: 2 },
    rows: { group: "Window", label: "Panes down", hint: "How many panes of glass sit on top of each other.", at: 0.45, ends: ["1 down", "6 down"], unit: "rows", min: 1, max: 6, step: 1, value: 3 },
    bars: { group: "Window", label: "Bars", hint: "How thick the bars between the panes are.", at: 0.45, ends: ["Thin", "Thick"], unit: "%", min: 0.004, max: 0.07, step: 0.002, value: 0.02 },
    slant: { group: "Window", label: "Slant", hint: "How far the light leans over when the sun is low.", at: 0.68, ends: ["Upright", "Long and leaning"], min: 0, max: 1.6, step: 0.05, value: 1 },
    leaves: { group: "Tree outside", label: "Leaves", hint: "The shadow of a tree outside the window.", at: 0.52, ends: ["No tree", "Full shade"], unit: "%", min: 0, max: 1, step: 0.02, value: 0.62 },
    wind: { group: "Tree outside", label: "Wind", hint: "How much the leaves move. Press play to see it.", at: 0.52, move: [0.42, 0.66], near: 1.6, eye: [0.3, 0.55], ends: ["Still", "Stormy"], min: 0, max: 4, step: 0.1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sun: hex(opts.sun), u_moon: hex(opts.moon), u_panes: opts.panes, u_soft: opts.soft, u_big: opts.size, u_rows: opts.rows, u_bars: opts.bars, u_slant: opts.slant, u_leaves: opts.leaves, u_wind: opts.wind, u_dim: opts.dim, u_dust: opts.dust });
    full.draw();
  },
});
