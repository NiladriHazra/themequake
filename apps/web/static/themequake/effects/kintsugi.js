import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// fine cracks run out from the button and fill with gold. the other page comes up out of the seams, and the seams close
const body = `uniform vec3 u_gold; uniform float u_far,u_size2,u_wide,u_shine,u_crook,u_flow,u_light,u_lift,u_relief,u_luck,u_late;
vec2 cell(vec2 i){ return .5+.40*(hash2(i+11.)*2.-1.); }
// how far it is to the nearest seam, and which piece this is
vec3 seams(vec2 p){ vec2 n=floor(p),f=fract(p),mr,mg; float md=8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+cell(n+g)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } 
  md=8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j),r=g+cell(n+g)-f; if(dot(mr-r,mr-r)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return vec3(md,n+mg); }
vec2 bent(vec2 p){ return p/u_size2+.085*u_crook*vec2(vn(p*4.3/u_size2)-.5,vn(p*4.3/u_size2+31.)-.5)*2.+.013*u_crook*vec2(vn(p*15./u_size2)-.5,vn(p*15./u_size2+7.)-.5)*2.; }
// where the middle of a piece really is, for pieces cut along crooked lines
vec2 heart(vec2 cb){ vec2 m=cb*u_size2; for(int i=0;i<4;i++) m+=(cb-bent(m))*u_size2; return m; }
void main(){ vec2 p=start(),bp=bent(p); vec3 s=seams(bp); float px=2./u_size.y; vec2 id=s.yz,cb=id+cell(id),mid=heart(cb); float luck=hash(id+3.);
  float far=length(p-O)/u_far,late=far*.30*u_late,lateP=length(mid-O)/u_far*.30*u_late; float crack=ss(0.,.10,t-late*.8-.05*vn(p*3.)),k=sat((t-.20-lateP*1.1-.06*u_luck*luck)/.34),close=ss(0.,1.,sat((t-.66-late*.5)/.2)); k=k*k*k*(k*(k*6.-15.)+10.);
  // every piece turns over where it lies, one flat plate, and its gold goes with it. the other page is its back and lies under it too
  vec2 P=p; float in1=1.,side=0.,sa=0.,li=0.; vec3 bed=vec3(0.); bool turning=k>0.&&k<1.;
  if(turning){ float an=k*PI,co=cos(an); sa=sin(an); float ca=max(abs(co),.012),sg=co<0.?-1.:1.; float ax=hash(id+5.)*PI; vec2 u=vec2(cos(ax),sin(ax)),v=vec2(-u.y,u.x),d=p-mid; 
    // seen in perspective: the side that comes up is a little larger
    float fit=1.-.10*sa,hv=dot(d,v),hu=dot(d,u),tip=.34*u_lift*sa*sg; float y=hv/(ca*fit+hv*tip),z=1.+y*tip; P=mid+u*(hu*z/fit)+v*y; if(z<.2) P=vec2(99.); s=seams(bent(P)); in1=s.y==id.x&&s.z==id.y?ss(0.,px/u_size2/max(ca,.25),s.x):0.;
    // its edge has a thickness, and that is gold too
    float th=.030*sa*(.6+.4*u_lift); hv+=th*sg; y=hv/(ca*fit+hv*tip); z=1.+y*tip; vec2 P2=mid+u*(hu*z/fit)+v*y; vec3 s2=z<.2?vec3(0.):seams(bent(P2)); side=s2.y==id.x&&s2.z==id.y?ss(0.,px/u_size2/max(ca,.25),s2.x):0.;
    li=dot(v*sa*sg,normalize(vec2(-.5,.85))); vec3 r0=seams(bp); bed=Next(p)*(1.-(D<.5?.30:.45)*sa*ss(.0,.48,r0.x)*min(u_relief,1.4)); }
  float d=s.x*u_size2,w=(.0016+.0125*(.7+.45*vn(P*3.+2.))*u_wide)*crack*(1.-close); w=max(w,turning?.007*u_wide*sa:0.);
  vec3 c=k<.5?Was(P):Next(P); c*=1.+(min(li,0.)*.26+max(li,0.)*.06-sa*.06)*u_relief;
  c*=1.-.30*crack*(1.-close)*exp(-max(d-w,0.)*46.);
  if(w>0.&&d<w+px*2.){ float h=sqrt(max(1.-pow(min(d/max(w,1e-4),1.),2.),0.)); vec2 q=vec2(.003,0.); vec2 g=vec2(seams(bent(P+q)).x-seams(bent(P-q)).x,seams(bent(P+q.yx)).x-seams(bent(P-q.yx)).x)*u_size2/.006; 
    vec3 n=normalize(vec3(-g*(1.-h)*1.5*-1.,h+.25)); n.xy+=.24*(vec2(vn(P*60.+T*.5*u_flow),vn(P*60.+9.))-.5); n=normalize(n); vec3 r=reflect(vec3(p*.25,-1.),n); float lt=ss(-.5,.9,dot(r,normalize(vec3(-.45,.62,.64)))); 
    vec3 au=mix(u_gold*.42,u_gold*1.05,lt); au+=mix(u_gold,vec3(1.),.6)*pow(lt,9.)*1.5*u_shine; float pour=exp(-pow((t-late-.12)/.055,2.)),glint=exp(-pow((far-(t-.28)*2.6)/.09,2.)); au+=u_gold*(pour*.7+glint*.9*u_shine)*u_light; 
    c=mix(c,au,ss(w+px*.5,w-px*.5,d)*ss(0.,.3,crack)*ss(0.,px*.8,w)); }
  if(turning) c=mix(mix(bed,u_gold*mix(.42,.85,sat(.5+li)),side),c,in1);
  o=vec4(c,1.); }`;

export default define({
  id: "kintsugi",
  name: "Kintsugi",
  line: "Cracks run through the page and fill with gold. Each piece turns over, edged in it, and the seams heal.",
  seconds: 2.8,
  moments: [[0, "Cracks"], [0.22, "Turns over"], [0.7, "Heals"]],
  controls: {
    gold: { group: "Gold", label: "Gold", hint: "The colour of the metal in the seams and on the broken edges.", at: 0.56, type: "color", value: "#f2b23e" },
    wide: { group: "Gold", label: "Seam width", hint: "How wide the filled cracks are.", at: 0.62, near: 1.6, ends: ["Hairlines", "Thick seams"], min: 0.3, max: 2.5, step: 0.05, value: 1 },
    shine: { group: "Gold", label: "Shine", hint: "How brightly the gold catches the light.", at: 0.5, near: 1.6, ends: ["Matt", "Polished"], min: 0, max: 2, step: 0.05, value: 1 },
    light: { group: "Gold", label: "Running light", hint: "The glow that runs through the seams as they fill.", at: 0.32, near: 1.8, ends: ["None", "Glowing"], min: 0, max: 5, step: 0.05, value: 1 },
    flow: { group: "Gold", label: "Shimmer", hint: "How fast the light dances on the gold.", at: 0.54, near: 3.5, eye: [0.45, 0.62], move: [0.4, 0.62], ends: ["Still", "Dancing"], min: 0, max: 5, step: 0.1, value: 1 },
    size: { group: "Pieces", label: "Piece size", hint: "How big the pieces are.", at: 0.52, ends: ["Many small ones", "A few big ones"], min: 0.5, max: 2, step: 0.05, value: 1, unit: "×" },
    crook: { group: "Pieces", label: "Crooked cracks", hint: "How much the cracks wander.", at: 0.57, ends: ["Straight cuts", "Wandering"], min: 0, max: 2, step: 0.05, value: 1 },
    lift: { group: "Pieces", label: "Depth", hint: "How thick the pieces are, and how far they tip towards you as they turn.", at: 0.52, near: 1.5, ends: ["Flat", "Right at you"], min: 0, max: 4, step: 0.1, value: 1 },
    relief: { group: "Pieces", label: "Light and shade", hint: "How much a piece darkens and brightens as it turns.", at: 0.56, near: 1.5, ends: ["Even light", "Strong light"], min: 0, max: 2.2, step: 0.05, value: 1 },
    late: { group: "Order", label: "Spreads out", hint: "Whether the pieces turn together or one after another from the button.", at: 0.42, ends: ["All together", "From the button"], unit: "%", min: 0, max: 1, step: 0.05, value: 1 },
    luck: { group: "Order", label: "Uneven timing", hint: "How much neighbours fall out of step.", at: 0.54, ends: ["In step", "Each on its own"], min: 0, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, w, h }) => (t, sec, base) => {
    tools({ ...base, u_gold: hex(opts.gold), u_far: (reach / h) * 2, u_size2: 0.46 * opts.size * Math.min(1, (w / h) * 1.1), u_wide: opts.wide, u_shine: opts.shine, u_crook: opts.crook, u_flow: opts.flow, u_light: opts.light, u_lift: opts.lift, u_relief: opts.relief, u_luck: opts.luck, u_late: opts.late });
    full.draw();
    return { bloom: 0.14 };
  },
});
