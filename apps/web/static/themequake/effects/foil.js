import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page itself is the foil. it never moves. a light is carried over it, the pressed facets split that light into colour, and the theme turns over under its brightest line
const body = `uniform float u_spread,u_col,u_pat,u_way;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
// the colours a fine grating throws, red to violet, black either side
vec3 rainbow(float x){ vec3 y=(x-vec3(.72,.50,.27))*vec3(3.6,3.9,4.3); return max(1.-y*y,0.); }
float lum(vec2 uv,float k){ return dot(mix(textureLod(u_old,uv,1.).rgb,textureLod(u_new,uv,1.).rgb,k),vec3(.3,.59,.11)); }
void main(){ vec2 p=start(); vec2 dir=normalize(vec2(u_way,.42)); float reach=dot(vec2(asp,1.),abs(dir))+.62*u_spread; 
  // slow in, steady across, slow out
  float go=mix(t,io(t),.55); float at=mix(-reach,reach,go); float line=dot(p,dir); float bow=.10*sin(dot(p,vec2(-dir.y,dir.x))*1.3+t*2.); float s=(at-line+bow)/u_spread; 
  float turned=ss(-.045,.045,s); vec2 uv=clamp(v_uv,.001,.999); 
  // the letters stand a hair proud of the foil, so the light bends at their edges
  vec2 e=1.6/u_size; vec2 rel=vec2(lum(uv+vec2(e.x,0.),turned)-lum(uv-vec2(e.x,0.),turned),lum(uv-vec2(0.,e.y),turned)-lum(uv+vec2(0.,e.y),turned)); 
  vec3 c=mix(Was(p),Next(p),turned); float l=dot(c,vec3(.3,.59,.11)); 
  // small triangles, each ruled with lines at an angle of its own
  vec2 g=p*36./u_pat; g=vec2(g.x-g.y*.577,g.y*1.155); vec2 id=floor(g),f=fract(g); float tri=step(1.,f.x+f.y); float h=hash(id+tri*17.3),h2=hash(id*1.7+tri*5.1+3.); vec3 w=tri>.5?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f.x,f.y,1.-f.x-f.y); float seam=ss(0.,.055,min(w.x,min(w.y,w.z))); 
  float near=exp(-s*s*3.2),wide=exp(-s*s*.85)*ss(1.5,.9,abs(s)); 
  // facets lie in loose groups, and each group leans its own way
  float lean=vn(id*.17+9.)-.5,lean2=vn(id*.13+40.)-.5; 
  // which colour a facet sends to the eye depends on how it is ruled and where the light is
  vec2 to=vec2(s*.9+rel.x*.7+(h-.5)*.10+lean*.34,dot(p,vec2(-dir.y,dir.x))*.16+rel.y*.7+(h2-.5)*.10+lean2*.34); float ord=length(to)*1.9+h*.07; vec3 first=rainbow(fract(ord*1.12+.02)); vec3 second=rainbow(fract(ord*2.1+.35)); vec3 holo=first*.85+second*.35; holo=mix(holo,vec3(dot(holo,vec3(.34)))*vec3(.96,1.,1.06),.40); float brush=vn(vec2(dot(p,dir)*26.,dot(p,vec2(-dir.y,dir.x))*420.)); holo*=.84+.32*brush; 
  float facet=.38+.62*pow(.5+.5*cos(h*2.2+lean*9.+s*6.5),1.7); float glint=pow(.5+.5*cos(h2*TAU+s*13.+h*9.),26.)*near; 
  float amt=(near*.95+wide*.42)*facet*mix(.72,1.,seam); amt*=.88*u_col; 
  // on a bright page the colour stains the paper. on a dark one it shines
  vec3 stain=c*mix(vec3(1.),.30+1.05*holo,sat(amt*1.05)); vec3 shine=c+holo*amt*.80; vec3 k=mix(shine,stain,ss(.25,.75,l)); k*=1.-.30*wide*(1.-near)*(.6+.4*brush)*ss(0.,.4,l)*u_col; 
  k+=(holo*.5+.6)*glint*.75*u_col; float crest=exp(-pow(s*8.5,2.)); k+=vec3(1.,.985,.96)*crest*.30; k+=abs(rel.x+rel.y)*near*holo*.9*u_col; 
  float body1=ss(0.,.05,t)*ss(1.,.95,t); o=vec4(mix(c,k,body1),1.); }`;

export default define({
  id: "foil",
  name: "Foil",
  line: "The page turns to holographic foil under a passing light, and the theme changes along its brightest line.",
  seconds: 2.2,
  controls: {
    spread: { label: "Spread", min: 0.4, max: 2, step: 0.05, value: 1 },
    colour: { label: "Colour", min: 0, max: 2, step: 0.05, value: 1 },
    size: { label: "Pattern", min: 0.4, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w, h }) => (t, sec, base) => {
    tools({ ...base, u_spread: opts.spread * Math.min(1, 0.35 + (0.5 * w) / h), u_col: opts.colour, u_pat: opts.size, u_way: ox > w / 2 ? -1 : 1 });
    full.draw();
    return { bloom: 0.25 };
  },
});
