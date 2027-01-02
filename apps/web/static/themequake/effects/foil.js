import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page itself is the foil. it never moves. a light is carried over it, the pressed facets split that light into colour, and the theme turns over under its brightest line
const body = `uniform float u_spread,u_col,u_pat,u_way;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
// the colours a fine grating throws, red to violet, black either side
vec3 rainbow(float x){ vec3 y=(x-vec3(.72,.50,.27))*vec3(3.6,3.9,4.3); return max(1.-y*y,0.); }
float lum(vec2 uv,float k){ return dot(mix(textureLod(u_old,uv,1.).rgb,textureLod(u_new,uv,1.).rgb,k),vec3(.3,.59,.11)); }
void main(){ vec2 p=start(); vec2 dir=normalize(vec2(u_way,.42)); float reach=dot(vec2(asp,1.),abs(dir))+.95*u_spread*.66; 
  // slow in, steady across, slow out
  float go=mix(t,io(t),.55); float at=mix(-reach,reach,go); float line=dot(p,dir); float bow=.10*sin(dot(p,vec2(-dir.y,dir.x))*1.3+t*2.); float s=(at-line+bow)/(u_spread*.66); 
  float turned=ss(-.018,.018,s); vec2 uv=clamp(v_uv,.001,.999); 
  // the letters stand a hair proud of the foil, so the light bends at their edges
  vec2 e=1.6/u_size; vec2 rel=vec2(lum(uv+vec2(e.x,0.),turned)-lum(uv-vec2(e.x,0.),turned),lum(uv-vec2(0.,e.y),turned)-lum(uv+vec2(0.,e.y),turned)); 
  vec3 c=mix(Was(p),Next(p),turned); float l=dot(c,vec3(.3,.59,.11)); 
  // the foil is pressed with hair lines that swirl in wide, slow curves. which way they run decides the colour they throw
  vec2 q=p/u_pat; float th=.9*sin(q.x*1.5+.7*sin(q.y*1.9+.4))+.8*cos(q.y*1.7-.8*sin(q.x*1.2+1.)); vec2 P=v_uv*u_size; float ph=(dot(P,dir)+th*42.*u_pat)/(3.0*mix(1.,u_pat,.5))+.9*vn(P*.045); float ruled=.5+.5*sin(ph*TAU)*(.35+.65*vn(P*.018+7.)); 
  float near=exp(-s*s*3.2),wide=exp(-s*s*.85)*ss(1.5,.9,abs(s)); 
  float ord=s*.82+th*.26+.20*dot(p,vec2(-dir.y,dir.x))+(ruled-.5)*.03; vec3 first=rainbow(fract(ord+.02)); vec3 second=rainbow(fract(ord*1.9+.35)); vec3 holo=first*.95+second*.22; holo=mix(holo,vec3(dot(holo,vec3(.34)))*vec3(1.02,1.04,1.10)*1.30,.66); 
  // the metal itself: hair scratches along the grain, and here and there a grain that faces the light for an instant
  vec2 gd=vec2(dot(P,vec2(-dir.y,dir.x)),dot(P,dir)); float scr=vn(vec2(gd.x*.035,gd.y*1.7))*.6+vn(vec2(gd.x*.09+9.,gd.y*.75))*.4; holo*=.62+.80*scr; 
  vec2 cellp=P/3.4,ci=floor(cellp); vec2 h2=hash2(ci+.5); float when=(h2.x-.5)*1.5; float spark=step(.80,h2.y)*ss(.55,.12,length(fract(cellp)-.5))*exp(-pow((s-when)*26.,2.)); float line1=ss(.74,.92,scr)*exp(-s*s*9.); 
  // broad sheens, light beside dark, the way metal shows a room
  float sheen=.5+.5*cos(th*2.6+s*6.); float brush=.80+.40*vn(vec2(dot(P,vec2(-dir.y,dir.x))*.02,dot(P,dir)*.9)); holo*=brush*(.86+.28*ruled); float facet=.50+.50*sheen*sheen; float glint=pow(sheen,22.)*ruled*near*.6; float seam=1.; 
  float amt=(near*.95+wide*.42)*facet*mix(.72,1.,seam); amt*=.88*u_col; 
  // on a bright page the colour stains the paper. on a dark one it shines
  vec3 stain=c*mix(vec3(1.),.30+1.05*holo,sat(amt*1.05)); vec3 shine=c+holo*amt*.80; vec3 k=mix(shine,stain,ss(.25,.75,l)); k*=1.-.30*wide*(1.-near)*(.6+.4*brush)*ss(0.,.4,l)*u_col; 
  k+=(holo*.5+.6)*glint*.75*u_col; k+=vec3(.97,.985,1.)*(spark*.95+line1*.30); float crest=exp(-pow(s*13.,2.)),second1=exp(-pow((s-.30)*16.,2.))+.6*exp(-pow((s+.38)*18.,2.)); k+=vec3(1.,.985,.96)*(crest*.42+second1*.13*brush); k+=(rel.x+rel.y)*exp(-s*s*5.)*vec3(.95,.97,1.)*.42; 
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
