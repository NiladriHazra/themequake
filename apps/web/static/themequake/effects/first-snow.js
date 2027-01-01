import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// snow lies thickest along the foot of the page and on top of whatever stands out. the gust takes it sideways in one long sheet
const body = `uniform vec3 u_snow; uniform float u_wind,u_flake,u_way;
float dune(float x,float s){ return .16*sin(x*1.5+s)+.07*sin(x*3.7+s*2.)+.05*(vn(vec2(x*5.,s))-.5); }
float lumo(vec2 p){ return dot(textureLod(u_old,clamp(toP(p)/u_size,.002,.998),2.).rgb,vec3(.3,.59,.11)); }
void main(){ vec2 p=start(); float cold=ss(0.,.18,t)*ss(1.,.80,t); float lay=ss(.04,.60,t); float gust=ss(.60,.97,t); float way=u_way; float L=asp+1.1; float f=mix(-L,L,gust); float s=p.x*way-f+.22*(fbm4(vec2(p.y*2.2,T*.5))-.5)+.13*p.y; float gone=ss(.12,-.20,s); 
  // first a dusting, then banks that climb from the foot of the page, then everything
  float n=fbm(p*4.5+4.),fine=vn(p*u_size.y*.11); float ledge=sat((lumo(p-vec2(0.,.012))-lumo(p+vec2(0.,.012)))*5.); ledge=max(ledge,sat((lumo(p+vec2(0.,.012))-lumo(p-vec2(0.,.012)))*3.)); float dust=ss(.0,.34,lay*1.25-.40-n*.62+ledge*.50*ss(0.,.4,lay)+.10*(fine-.5)); float bank=-1.45+2.9*pow(lay,1.35)+dune(p.x,1.3)*.9; float h=ss(-.012,.05,bank-p.y); float white=max(dust,h); 
  float hgt=max(dust*.25,h)*(.6+.4*n); float e=.014; float n2=fbm((p+vec2(-e,e*1.5))*4.5+4.); float shade=.5+(n-n2)*4.2; float crest=exp(-max(bank-p.y,0.)*17.)*h; vec3 snow=u_snow*mix(vec3(.76,.82,.92),vec3(1.),sat(shade*.75+.32)); snow=mix(snow,u_snow*1.03,crest*.7); float b2=bank-.34-dune(p.x+2.,4.)*.8; snow*=1.-.16*ss(-.01,.02,b2-p.y)*exp(-max(b2-p.y,0.)*5.); snow+=step(.988,hash(floor(toP(p)*.5)))*.5*ss(.55,.8,vn(p*30.+T))*white; 
  float night=D>.5?ss(.35,.66,t):1.-ss(.35,.66,t); snow*=mix(vec3(1.),vec3(.60,.67,.82),night*.75); vec3 a=mix(Was(p),Next(p),0.); a*=mix(vec3(1.),vec3(.92,.95,1.),cold); vec3 c=mix(a,snow,white); c=mix(c,Next(p),gone); 
  // what the gust carries
  float tail=ss(-1.1,-.02,s)*ss(.42,0.,s)*ss(.60,.66,t)*ss(1.,.93,t); vec2 w=vec2(p.x*way*1.4-T*4.2*u_wind,p.y*6.+.8*sin(p.x*2.+T)); float veil=pow(sat(fbm4(w)*1.6-.35),1.4); c=mix(c,snow,sat(veil*1.25)*tail); 
  for(int i=0;i<4;i++){ float z=float(i); float sc=mix(13.,4.,z/3.); vec2 g=p*sc; g.y+=T*(1.5+.5*z)*sc*.32; g.x+=sin(T*.9+z*2.+p.y*1.7)*.35-way*gust*gust*sc*3.4*u_wind; g.y+=hash(vec2(floor(g.x),z+2.))*11.; vec2 id=floor(g),hh=hash2(id+z*9.); float on=step(hash(id+z*3.+5.),.40*u_flake); float d=length((fract(g)-.15-.7*hh)*vec2(1.-.45*gust,1.)); float R=.050+.075*hh.y; float blur=.25+.9*z/3.; c=mix(c,mix(u_snow,vec3(.55,.64,.82),.30*(1.-white)*step(.6,dot(a,vec3(.33)))),on*ss(R,R*(1.-blur)-.01,d)*mix(.85,.42,z/3.)*cold); } o=vec4(c,1.); }`;

export default define({
  id: "first-snow",
  name: "First Snow",
  line: "Snow settles over the page until it is white, then one gust clears it.",
  seconds: 2.8,
  controls: {
    snow: { label: "Snow", type: "color", value: "#f3f7ff" },
    wind: { label: "Wind", min: 0.3, max: 2, step: 0.05, value: 1 },
    flakes: { label: "Flakes", min: 0.3, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w }) => (t, sec, base) => {
    tools({ ...base, u_snow: hex(opts.snow), u_wind: opts.wind, u_flake: opts.flakes, u_way: ox > w / 2 ? -1 : 1 });
    full.draw();
  },
});
