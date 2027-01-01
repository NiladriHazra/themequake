// a plush monkey hanging by both hands. the bar runs through y = 1.3. joints: 0 knees up, 1 legs to one side, 2 kick, 3 head to one side, 4 eyes shut, 5 mouth open, 6 tail
export default { show: { yaw: 0.2, pitch: 0.05, size: 0.3, up: 0.05, bg: "#f6c453", j: [0.4, 0, 0, 0.1, 0, 0.4, 0] }, R: 1.72, hair: { fine: 74, comb: `vec4 hair(float m,vec3 p){ if(m>1.5) return vec4(0); vec3 q=p-vec3(0,.40,.10); float face=ss(.50,.30,length(q)); return vec4(mix(vec3(sign(p.x)*.15,-1.,.05),normalize(vec3(q.x,q.y+.05,-.35)),face),.040); }` }, shape: `
const vec3 HEAD=vec3(0,.40,.10);
vec3 inHead(vec3 p){ vec3 q=p-HEAD; q.xy=mul(q.xy,J(3)); return q; }
float fluffy(vec3 p){ return vn(p*vec3(30.,15.,30.))*.65+vn(p*vec3(64.,34.,64.))*.35; }
float limb(vec3 p,vec3 a,vec3 b,vec3 c,float r,float s){ return smin(cone(p,a,b,r,mix(r,s,.5)),cone(p,b,c,mix(r,s,.5),s),.03); }
// where the feet are: they swing, tuck and pedal
void leg(float s,out vec3 h,out vec3 k,out vec3 f){ float up=J(0)+.22*s*J(2); h=vec3(.15*s,-.60,.02); k=h+vec3(.13*s+.12*J(1),-.30+.34*up,.12+.20*up); f=k+vec3(.03*s+.20*J(1),-.36+.14*up,-.05-.10*up); }
float tail(vec3 p,out float u){ float d=1e3; u=0.; vec3 a=vec3(.02,-.62,-.18); float an=-2.35+.25*J(6); for(int i=0;i<9;i++){ float f=float(i); vec3 b=a+vec3(cos(an),sin(an),-.10)*.135; float e=cap(p,a,b,.052-.002*f); if(e<d){ d=e; u=(f+.5)/9.; } a=b; an+=-.16-.085*f+.22*J(6)*sin(f*.7); } return d; }
vec2 map(vec3 p){
  float u;
  float d=ell(p-vec3(0,-.33,.0),vec3(.315,.385,.275)); d=smin(d,ell(p-vec3(0,-.05,.0),vec3(.25,.20,.2)),.10);
  vec3 q=inHead(p); float hd=smin(ell(q,vec3(.415,.375,.36)),ell(q-vec3(0,-.14,.06),vec3(.34,.24,.29)),.08);
  hd=smin(hd,cone(q,vec3(.0,.33,.06),vec3(.05,.52,.10),.075,.012),.05); hd=smin(hd,cone(q,vec3(-.06,.32,.06),vec3(-.13,.48,.10),.06,.01),.04); hd=smin(hd,cone(q,vec3(.07,.32,.06),vec3(.17,.45,.09),.05,.01),.04);
  d=smin(d,hd,.04);
  for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec3 h,k,f; leg(s,h,k,f); d=smin(d,limb(p,vec3(.25*s,-.06,0.),vec3(.60*s,.50,-.02),vec3(.35*s,1.17,.04),.112,.083),.05); d=smin(d,limb(p,h,k,f,.135,.09),.07); }
  d=smin(d,tail(p,u),.04); vec2 r=vec2(d*.9,1.);
  // ears: a soft dish
  vec3 e=vec3(abs(q.x),q.yz)-vec3(.435,.03,-.03); e.xz=mul(e.xz,-.35); float ear=smax(ell(e,vec3(.165,.175,.085)),-ell(e-vec3(.01,0.,.085),vec3(.105,.115,.065)),.03); r=U(r,vec2(ear*.9,2.));
  // the face: a mask with a muzzle on it
  float ms=smin(ell(q-vec3(0,-.145,.285),vec3(.215,.150,.150)),ell(vec3(abs(q.x),q.yz)-vec3(.115,.045,.245),vec3(.135,.155,.125)),.05);
  float gape=smax(ell(q-vec3(0,-.175,.40),vec3(.02+.105*J(5),.001+.115*J(5),.12)),q.y+.178+.5*q.x*q.x,.015); float smile=J(5)*.1+max(abs(length(q.xy-vec2(0,-.03))-.165)-.008,max(q.y+.125,-(q.z-.3))); ms=smax(ms,-min(gape,smile),.014); r=U(r,vec2(ms*.9,3.));
  r=U(r,vec2(ell(q-vec3(0,-.285,.335),vec3(.062,.018+.028*J(5),.05))+(J(5)<.05?1.:0.),6.));
  vec3 ey=vec3(abs(q.x),q.yz)-vec3(.118,.055,.315); r=U(r,vec2(ell(ey,vec3(.068,.084*mix(1.,.10,J(4)),.060)),4.)); r=U(r,vec2(ell(q-vec3(0,-.055,.425),vec3(.046,.030,.030)),5.));
  // hands over the bar, and feet
  for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec3 h,k,f; leg(s,h,k,f); vec3 a=p-vec3(.34*s,1.26,.06); float hand=ell(a,vec3(.10,.095,.075)); for(int j=0;j<3;j++){ float x=(float(j)-1.)*.062; hand=smin(hand,cap(a,vec3(x,.03,.05),vec3(x*1.05,.105,-.01),.036),.018); hand=smin(hand,cap(a,vec3(x,-.01,.07),vec3(x,.06,.065),.034),.012); } r=U(r,vec2(hand,3.));
    vec3 b=p-f-vec3(.0,-.05,.05); float foot=smin(ell(b,vec3(.095,.075,.15)),length(b-vec3(-.085*s,.01,.03))-.042,.03); r=U(r,vec2(foot,3.)); }
  return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 q=inHead(p); float v=fluffy(p),u;
  if(m<1.5){ s.c=mix(vec3(.36,.165,.07),vec3(.50,.25,.11),v); float belly=ss(.02,-.03,length((p.xy-vec2(0,-.34))/vec2(.205,.27))-1.)*step(.05,p.z)*step(p.y,-.02); s.c=mix(s.c,vec3(.95,.76,.54)*1.,belly); if(tail(p,u)<.03) s.c=mix(s.c,vec3(.95,.76,.54)*1.,ss(.80,.9,u)); s.rough=.8; s.fuzz=.6; }
  else if(m<2.5){ vec3 e=vec3(abs(q.x),q.yz)-vec3(.435,.03,-.03); s.c=mix(vec3(.34,.16,.07),vec3(.98,.60,.50),ss(.125,.10,length(e.xy*vec2(1.,.93)))*step(0.,n.z)); s.rough=.7; s.fuzz=.4; }
  else if(m<3.5){ s.c=vec3(.97,.77,.56); vec2 c=vec2(abs(q.x)-.205,q.y+.095); s.c=mix(s.c,vec3(1.,.47,.36),exp(-dot(c,c)*330.)*.7*step(.2,q.z)); s.c*=1.-.72*ss(.014,.004,abs(length(q.xy-vec2(0,-.03))-.165))*step(q.y,-.12)*step(.3,q.z)*step(p.y,.5)*ss(.25,.0,J(5)); if(length(q.xy-vec2(0,-.22))<.14&&q.z>.28&&q.z<.405&&J(5)>.1) s.c=mix(s.c,vec3(.30,.04,.05),ss(.09,.06,length((q.xy-vec2(0,-.225))*vec2(.85,1.15)))*J(5)); s.rough=.55; s.fuzz=.35; }
  else if(m<4.5){ vec2 c=q.xy-vec2(q.x<0.?-.118:.118,.055); s.c=vec3(.03,.015,.012); s.rough=.06; s.coat=1.; float o=1.-J(4); s.glow=(vec3(2.1)*ss(.021,.015,length(c-vec2(-.020,.028)))+vec3(.9)*ss(.011,.007,length(c-vec2(.022,-.026)))+vec3(.26,.11,.03)*ss(.07,.02,length(c-vec2(0,-.04))))*o; }
  else if(m<5.5){ s.c=vec3(.16,.06,.05); s.rough=.25; s.coat=.7; }
  else { s.c=vec3(.95,.32,.34); s.rough=.3; s.coat=.5; } }` };
