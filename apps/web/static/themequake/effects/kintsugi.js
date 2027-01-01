import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// fine cracks run out from the button and fill with gold. the other page comes up out of the seams, and the seams close
const body = `uniform vec3 u_gold; uniform float u_far,u_size2,u_wide,u_shine;
vec2 cell(vec2 i){ return .5+.40*(hash2(i+11.)*2.-1.); }
// how far it is to the nearest seam, and which piece this is
vec3 seams(vec2 p){ vec2 n=floor(p),f=fract(p),mr,mg; float md=8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+cell(n+g)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } 
  md=8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j),r=g+cell(n+g)-f; if(dot(mr-r,mr-r)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return vec3(md,n+mg); }
vec2 bent(vec2 p){ return p/u_size2+.085*vec2(vn(p*4.3/u_size2)-.5,vn(p*4.3/u_size2+31.)-.5)*2.+.013*vec2(vn(p*15./u_size2)-.5,vn(p*15./u_size2+7.)-.5)*2.; }
// what lies under the pieces: gold, still liquid
vec3 molten(vec2 p){ vec2 q=p*1.9+vec2(0.,T*.35); q+=.6*vec2(vn(q*.8+3.),vn(q*.8+11.)); float e=.06; vec2 g=vec2(vn(q+vec2(e,0.))-vn(q-vec2(e,0.)),vn(q+vec2(0.,e))-vn(q-vec2(0.,e)))/(2.*e); vec3 n=normalize(vec3(-g*.75,1.)),r=reflect(normalize(vec3(p*.25,-1.)),n); float li=ss(-.2,1.,dot(r,normalize(vec3(-.45,.62,.64)))); return mix(u_gold*vec3(.42,.30,.18),u_gold,li)+mix(u_gold,vec3(1.),.6)*pow(li,10.)*1.1*u_shine; }
void main(){ vec2 p=start(),bp=bent(p); vec3 s=seams(bp); float d=s.x*u_size2,px=2./u_size.y; vec2 id=s.yz,cb=id+cell(id); float luck=hash(id+3.);
  float far=length(p-O)/u_far,mid=length(p+(cb-bp)*u_size2-O)/u_far; float late=far*.30,lateP=mid*.30; float crack=ss(0.,.10,t-late*.8-.05*vn(p*3.)),k=sat((t-.20-lateP*1.1-.06*luck)/.34),close=ss(0.,1.,sat((t-.66-late*.5)/.2)); k=k*k*k*(k*(k*6.-15.)+10.);
  // every piece turns over where it lies. the other page is its back, and the gold shows while it stands on edge
  float an=k*PI,ca=abs(cos(an)),sa=sin(an); float ax=hash(id+5.)*PI; vec2 u=vec2(cos(ax),sin(ax)),v=vec2(-u.y,u.x),db=bp-cb; float big=1.-.05*sa,hv=dot(db,v)/max(ca*big,.02),hu=dot(db,u)/big; float per=1.+hv*sa*.16*sign(cos(an)); vec2 q=cb+(u*hu+v*hv)*per; vec3 c; vec2 at=p+(q-bp)*u_size2; float w=(.0016+.0125*(.7+.45*vn(p*3.+2.))*u_wide)*crack*(1.-close);
  if(k<=0.||k>=1.){ c=k>=1.?Next(p):Was(p); }
  else { vec3 sq=seams(q); float in1=sq.y==id.x&&sq.z==id.y?ss(0.,px*1.2,sq.x*u_size2*mix(1.,ca,.6)-w*.6):0.; vec3 face=k<.5?Was(at):Next(at); vec2 tip=v*sin(an)*sign(cos(an)); float li=dot(tip,normalize(vec2(-.5,.85))); face*=1.+li*.42-sa*.10; face+=max(li,0.)*.10*sa; face+=u_gold*exp(-sq.x*u_size2*70.)*.35*sa; 
    vec3 bed=molten(p)*(1.-.55*sa*ss(.30,.0,s.x)); c=mix(bed,face,in1); }
  c*=1.-.30*crack*(1.-close)*exp(-max(d-w,0.)*46.);
  if(w>0.&&d<w+px*2.){ float h=sqrt(max(1.-pow(min(d/max(w,1e-4),1.),2.),0.)); vec2 q=vec2(.003,0.); vec2 g=vec2(seams(bent(p+q)).x-seams(bent(p-q)).x,seams(bent(p+q.yx)).x-seams(bent(p-q.yx)).x)*u_size2/.006; 
    vec3 n=normalize(vec3(-g*(1.-h)*1.5*-1.,h+.25)); n.xy+=.24*(vec2(vn(p*60.),vn(p*60.+9.))-.5); n=normalize(n); vec3 r=reflect(vec3(p*.25,-1.),n); float li=ss(-.5,.9,dot(r,normalize(vec3(-.45,.62,.64)))); 
    vec3 au=mix(u_gold*.30,u_gold*1.05,li); au+=mix(u_gold,vec3(1.),.6)*pow(li,9.)*1.5*u_shine; float pour=exp(-pow((t-late-.12)/.055,2.)),glint=exp(-pow((far-(t-.28)*2.6)/.09,2.)); au+=u_gold*(pour*.7+glint*.9*u_shine); 
    c=mix(c,au,ss(w+px*.5,w-px*.5,d)*ss(0.,.3,crack)*ss(0.,px*.8,w)); } o=vec4(c,1.); }`;

export default define({
  id: "kintsugi",
  name: "Kintsugi",
  line: "Cracks run through the page and fill with gold. Each piece turns over on it, and the seams heal.",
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
