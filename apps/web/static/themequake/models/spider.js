// a jumping spider, drawn from the real thing: slate coat, pale bands, green jaws. joints: 0 step, 1 front legs up, 2 tuck, 3 chew
export default { show: { yaw: 0.35, pitch: 0.3, size: 0.35, up: -0.02, floor: 0.6, bg: "#f0a59a", rim: [0.05, 0.04, 0.09], j: [0,0.2] }, R: 1.6, hair: { fine: 125, comb: `vec4 hair(float m,vec3 p){ if(m>1.5) return vec4(0); vec3 a=vec3(abs(p.x),p.yz); vec2 g=legs(a,p.x); if(isLeg(p,g.x)) return vec4(vec3(sign(p.x)*.5,-.9,.1),.018*ss(2.95,2.4,g.y)+.008);
  float face=ss(.24,.34,p.z)*ss(.33,.24,p.y); return vec4(mix(vec3(p.x*.6,-.25,-1.),vec3(p.x*.4,-1.,.1),face),mix(mix(.040,.055,ss(-.1,-.4,p.z)),.028,face)); }` }, shape: `
void joint(float i,float s,out vec3 h,out vec3 k,out vec3 m,out vec3 f){ float a=mix(-1.02,1.02,i/3.),st=J(0)*TAU+i*PI*1.5+(s>0.?PI:0.); float on=step(.001,abs(J(0))),up=max(sin(st),0.)*.13*on; a+=cos(st)*.14*on; float L=1.06-.12*abs(i-1.5),tk=J(2);
  h=vec3(.20,-.07,-.10+.115*i); f=vec3(.2+L*cos(a)*mix(1.,.42,tk),-.58+up+tk*.12,L*sin(a)*.95+.05); k=mix(h,f,.36)+vec3(.02,.36+up,0.); m=mix(h,f,.74)+vec3(.05,.17+up*.6,0.);
  if(i>2.5){ f+=vec3(-.05,1.,.05)*J(1); m+=vec3(.1,.62,.02)*J(1); k+=vec3(.1,.24,0.)*J(1); } }
// x: how far, y: which part of the leg and how far along it
vec2 legs(vec3 a,float sx){ vec2 r=vec2(1e3,0.); for(int i=0;i<4;i++){ vec3 h,k,m,f; joint(float(i),sx,h,k,m,f); float w=i==3?1.28:1.; vec3 t=mix(m,f,.62);
  float d=smin(cone(a,h,k,.050*w,.070*w),cone(a,k,m,.064*w,.044*w),.022); d=smin(d,cone(a,m,t,.039*w,.026*w),.012); d=smin(d,cone(a,t,f,.026*w,.020*w),.008);
  if(d<r.x){ float q1=sat(dot(a-h,k-h)/dot(k-h,k-h)),q2=sat(dot(a-k,m-k)/dot(m-k,m-k)),q3=sat(dot(a-m,f-m)/dot(f-m,f-m)); r=vec2(d,q3>0.?2.+q3:q2>0.?1.+q2:q1); } } return r; }
// everything that is not a leg, near enough to say whose skin a point belongs to
float trunk(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); return min(min(ell(p-vec3(0,.07,-.62),vec3(.35,.31,.47)),ell(p-vec3(0,.03,.08),vec3(.36,.28,.38))),cap(a,vec3(.19,-.14,.34),vec3(.215,-.26,.53),.045)); }
bool isLeg(vec3 p,float d){ return d<.12&&d<trunk(p); }
vec2 map(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); float ab=ell(p-vec3(0,.07,-.62),vec3(.35,.31,.47)); float ce=ell(p-vec3(0,.02,.04),vec3(.35,.28,.37)); ce=smin(ce,ell(p-vec3(0,.07,.22),vec3(.355,.235,.2)),.09); float d=smin(ab,ce,.03);
  d=smin(d,cone(a,vec3(.25,.24,.27),vec3(.30,.33,.25),.020,.003),.025);
  float pd=smin(cone(a,vec3(.19,-.14,.34),vec3(.24,-.16,.50),.038,.040),ell(a-vec3(.20,-.25+.05*sin(J(3)*8.),.54),vec3(.046,.075,.045)),.03); d=smin(d,pd,.02);
  d=smin(d,legs(a,p.x).x,.028);
  vec2 r=vec2(d*.8,1.); vec3 c=a-vec3(.078,-.19,.38); c.xy=mul(c.xy,.08); r=U(r,vec2(ell(c,vec3(.074,.15,.075)),3.)); r=U(r,vec2(cone(a,vec3(.06,-.32,.42),vec3(.028,-.37,.43),.018,.003),4.));
  r=U(r,vec2(length(a-vec3(.118,.075,.335))-.112,2.)); r=U(r,vec2(length(a-vec3(.292,.105,.255))-.058,2.)); r=U(r,vec2(length(a-vec3(.300,.19,.03))-.036,2.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 a=vec3(abs(p.x),p.yz);
  if(m<1.5){ float v=vn(p*23.)*.6+vn(p*61.)*.4,e=(v-.5)*.10; s.c=mix(vec3(.030,.027,.029),vec3(.105,.092,.088),v); vec3 w=vec3(.74,.69,.61)*mix(.7,1.,v),o=vec3(.62,.24,.085)*mix(.7,1.1,v); vec2 lg=legs(a,p.x);
    if(isLeg(p,lg.x)){ float u=lg.y; s.c=mix(s.c,vec3(.17,.145,.125),.5*ss(1.9,2.3,u)); s.c=mix(s.c,w,.85*max(ss(.10,.05,abs(u-.98+e)),max(ss(.09,.04,abs(u-1.97+e)),ss(.07,.03,abs(u-2.55+e))))); }
    else { s.c=mix(s.c,w,.85*ss(.155,.185,p.y+e*.5)*ss(.34,.28,a.x)*ss(.16,.22,p.z)*ss(.30,.25,p.y)); s.c=mix(s.c,w,.8*ss(-.02,-.09,p.y+e)*ss(.14,.18,a.x)*ss(.2,.3,p.z));
      vec2 q=p.xz-vec2(0,-.66); float back=ss(.1,.2,p.y); s.c=mix(s.c,o,back*ss(.03,-.02,length(q*vec2(1.,.72))-.085+e)); s.c=mix(s.c,w,back*ss(.03,-.01,length((a.xz-vec2(.15,-.84))*vec2(1.,.7))-.042+e)); s.c=mix(s.c,w,.85*ss(.035,.0,abs(length((p-vec3(0,.0,-.58))*vec3(1.,.8,.86))-.395)+e)*ss(.0,.12,p.y)*ss(-.22,-.3,p.z)*ss(-.56,-.42,p.z)); }
    s.rough=.7; s.fuzz=.25; s.coat=.35; }
  else if(m<2.5){ s.c=vec3(.006,.005,.006); s.rough=.05; s.coat=1.; if(a.x<.24&&p.z>.26){ vec2 k=a.xy-vec2(.118,.075); float x=p.x<0.?-1.:1.; s.glow=vec3(1.5)*ss(.022,.008,length(vec2(k.x*x+.034,k.y-.042)*vec2(1.,1.25)))+mix(vec3(.03,.05,.045),vec3(.085,.045,.02),ss(-.05,.06,k.y))*ss(.104,.085,length(k))*ss(.045,.08,length(k)); } }
  else if(m<3.5){ float g=dot(n,vec3(0,.3,1.)); s.metal=1.; s.c=mix(vec3(.05,.16,.30),vec3(.07,.46,.27),ss(.4,1.05,g+.15*sin(p.y*16.))); s.rough=.34; n=normalize(n+(vec3(vn(p*90.),vn(p*90.+7.),vn(p*90.+13.))-.5)*.16); }
  else { s.c=vec3(.03,.01,.01); s.rough=.12; s.coat=1.; } }` };
