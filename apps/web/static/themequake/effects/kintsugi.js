import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// fine cracks run out from the button and fill with gold. the other page comes up out of the seams, and the seams close
const body = `uniform vec3 u_gold; uniform float u_far,u_size2,u_wide,u_shine;
vec2 cell(vec2 i){ return .5+.40*(hash2(i+11.)*2.-1.); }
// how far it is to the nearest seam, and which piece this is
vec3 seams(vec2 p){ vec2 n=floor(p),f=fract(p),mr,mg; float md=8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+cell(n+g)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } 
  md=8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j),r=g+cell(n+g)-f; if(dot(mr-r,mr-r)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return vec3(md,n+mg); }
vec2 bent(vec2 p){ return p/u_size2+.085*vec2(vn(p*4.3/u_size2)-.5,vn(p*4.3/u_size2+31.)-.5)*2.+.013*vec2(vn(p*15./u_size2)-.5,vn(p*15./u_size2+7.)-.5)*2.; }
void main(){ vec2 p=start(); vec3 s=seams(bent(p)); float d=s.x*u_size2,px=2./u_size.y; vec2 id=s.yz; float luck=hash(id+3.); 
  float far=length(p-O)/u_far; float late=far*.36; float crack=ss(0.,.11,t-late-.05*vn(p*3.)),k=sat((t-.30-late*.72-.07*luck)/.34),close=ss(0.,1.,sat((t-.60-late*.38)/.25)); k=k*k*(3.-2.*k); 
  // each piece settles by a hair when it breaks
  vec2 slip=(hash2(id)-.5)*.016*crack*(1.-k); vec3 a=Was(p+slip); a*=1.+(hash(id+9.)-.5)*.10*crack*(1.-k); 
  float w=(.0016+.0125*(.7+.45*vn(p*3.+2.))*u_wide)*crack*(1.-close); 
  // the other page rises from the gold to the middle of the piece
  float fill=k*(.62*u_size2)-.004; float e=.016+.05*k; vec3 b=Next(p); float m=k<=0.?0.:k>=1.?1.:ss(e,-e,d-fill-.02*(vn(p*9.)-.5)); m=max(m,ss(.62,.97,k)); vec3 c=mix(a,b,m); c+=u_gold*exp(-pow((d-fill)/.030,2.))*.26*ss(0.,.1,k)*ss(1.,.7,k); 
  c*=1.-.30*crack*(1.-close)*exp(-max(d-w,0.)*46.); 
  if(w>0.&&d<w+px*2.){ float h=sqrt(max(1.-pow(min(d/max(w,1e-4),1.),2.),0.)); vec2 q=vec2(.003,0.); vec2 g=vec2(seams(bent(p+q)).x-seams(bent(p-q)).x,seams(bent(p+q.yx)).x-seams(bent(p-q.yx)).x)*u_size2/.006; 
    vec3 n=normalize(vec3(-g*(1.-h)*1.5*-1.,h+.25)); n.xy+=.24*(vec2(vn(p*60.),vn(p*60.+9.))-.5); n=normalize(n); vec3 r=reflect(vec3(p*.25,-1.),n); float li=ss(-.5,.9,dot(r,normalize(vec3(-.45,.62,.64)))); 
    vec3 au=mix(u_gold*.30,u_gold*1.05,li); au+=mix(u_gold,vec3(1.),.6)*pow(li,9.)*1.5*u_shine; float pour=exp(-pow((t-late-.12)/.055,2.)),glint=exp(-pow((far-(t-.28)*2.6)/.09,2.)); au+=u_gold*(pour*.7+glint*.9*u_shine); 
    c=mix(c,au,ss(w+px*.5,w-px*.5,d)*ss(0.,.3,crack)*ss(0.,px*.8,w)); } o=vec4(c,1.); }`;

export default define({
  id: "kintsugi",
  name: "Kintsugi",
  line: "Fine cracks run through the page, fill with gold, and heal into the other one.",
  seconds: 2.8,
  controls: {
    gold: { label: "Gold", type: "color", value: "#f2b23e" },
    size: { label: "Piece size", min: 0.5, max: 2, step: 0.05, value: 1 },
    wide: { label: "Seam", min: 0.3, max: 2.5, step: 0.05, value: 1 },
    shine: { label: "Shine", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, w, h }) => (t, sec, base) => {
    tools({ ...base, u_gold: hex(opts.gold), u_far: (reach / h) * 2, u_size2: 0.46 * opts.size * Math.min(1, (w / h) * 1.1), u_wide: opts.wide, u_shine: opts.shine });
    full.draw();
    return { bloom: 0.14 };
  },
});
