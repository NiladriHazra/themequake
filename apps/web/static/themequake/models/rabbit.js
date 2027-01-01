// a plush moon rabbit, nose to +z. joints: 0 how far it is stretched out (-1 gathered, 1 full reach), 1 ears back, 2 nose, 3 eyes shut, 4 rolled up in a ball
export default { show: { yaw: 0.9, pitch: 0.12, size: 0.3, up: 0, bg: "#b9a6ff", j: [-0.3, 0.1] }, R: 1.55, hair: { fine: 80, comb: `vec4 hair(float m,vec3 p){ if(m<1.5) return vec4(vec3(0,-.25,-1.),.034); if(m<2.5&&p.z<-.5&&p.y>-.2) return vec4(normalize(p-vec3(0,.03,-.66)),.06); return vec4(0); }` }, shape: `
float nap(vec3 p){ return vn(p*vec3(32.,32.,15.))*.65+vn(p*vec3(68.,68.,34.))*.35; }
vec3 hd(){ return mix(vec3(0,.34+.05*J(0),.47+.07*J(0)),vec3(0,.10,.40),J(4)); }
void earAt(out vec3 a,out vec3 b,out vec3 c){ float k=J(1); a=hd()+vec3(.105,.20,-.06); b=a+vec3(.05,.34*cos(k),-.10-.34*sin(k)); c=b+vec3(.035,.30*cos(k*1.55+.15),-.30*sin(k*1.55+.15)); }
vec2 map(vec3 p){ float g=J(0),t=J(4); vec3 a=vec3(abs(p.x),p.yz),H=hd(),h=a-H;
  float d=ell(p-vec3(0,-.05+.03*g,-.22-.05*g),vec3(.335,.335-.03*g,.40+.07*g)); d=smin(d,ell(p-vec3(0,-.02+.02*g,.17+.05*g),vec3(.255,.27,.27)),.14);
  // haunches, long back feet, short front ones
  vec3 hip=vec3(.225,-.14,-.34),foot=mix(mix(vec3(.25,-.43,-.12),vec3(.25,-.40,-1.02),sat(g)),vec3(.25,-.42,.20),sat(-g)); foot=mix(foot,vec3(.2,-.24,.16),t); d=smin(d,ell(a-hip-vec3(0,0.,-.05*g),vec3(.15,.225,.24)),.07); d=smin(d,cone(a,hip+vec3(0,-.06,-.04),foot+vec3(0,.05,-.06),.125,.07),.06);
  vec3 sh=vec3(.135,-.13,.24),paw=mix(mix(vec3(.13,-.45,.30),vec3(.13,-.20,.86),sat(g)),vec3(.13,-.44,.16),sat(-g)); paw=mix(paw,vec3(.12,-.16,.34),t); d=smin(d,cone(a,sh,paw,.10,.062),.05);
  float hs=smin(ell(h,vec3(.255,.245,.27)),ell(h-vec3(.085,-.085,.13),vec3(.135,.115,.135)),.07); d=smin(d,hs,.05);
  vec3 e0,e1,e2; earAt(e0,e1,e2); vec3 q=a; float ear=smin(cone(q,e0,e1,.055,.088),cone(q,e1,e2,.088,.030),.03); d=smin(d,ear,.03);
  vec2 r=vec2(d*.88,1.);
  float fe=smin(cap(a,foot+vec3(0,-.015,-.05),foot+vec3(.01,-.02,.13*(1.-1.2*sat(g))),.070),cap(a,foot+vec3(0,-.015,-.05),foot+vec3(.01,-.05*sat(g),.13-.30*sat(g)),.068),.03); r=U(r,vec2(min(fe,ell(a-paw-vec3(0,-.005,.03),vec3(.068,.055,.085))),2.));
  r=U(r,vec2((length(p-vec3(0,.03,-.66-.10*g))-.135+.03*(nap(p*1.3)-.5))*.8,2.)); r=U(r,vec2(ell(h-vec3(.062,-.085,.215),vec3(.080,.068,.085))*.95,2.));
  r=U(r,vec2(ell(h-vec3(.165,.045,.155),vec3(.052,.070*mix(1.,.12,J(3)),.062)),3.)); r=U(r,vec2(ell(h-vec3(0,-.028+.012*J(2),.295),vec3(.040,.028,.026)),4.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 a=vec3(abs(p.x),p.yz),H=hd(),h=a-H; float v=nap(p);
  vec3 coat=mix(vec3(.47,.47,.78),vec3(.56,.57,.88),v),pale=vec3(.97,.94,1.);
  if(m<1.5){ s.c=coat; s.c=mix(s.c,pale,ss(-.14,-.26,p.y-.12*J(4))*ss(.30,.22,a.x)*step(h.z,.18)); vec3 e0,e1,e2; earAt(e0,e1,e2); float u=min(cap(a,e0,e1,0.),cap(a,e1,e2,0.)); if(u<.17&&h.y>.17){ vec3 f=normalize(vec3(.25,.25,1.)); s.c=mix(s.c,vec3(1.,.60,.66),ss(.35,.65,dot(n,f))*ss(.17,.26,h.y)*.9); }
    // a crescent on the brow
    float c=max(length(h.xy-vec2(0,.135))-.055,-(length(vec2(p.x-H.x,h.y)-vec2(.030,.155))-.050)); s.c=mix(s.c,vec3(1.,.95,.70),ss(.006,-.004,c)*step(.05,h.z)); s.glow=vec3(.9,.75,.35)*ss(.006,-.004,c)*step(.05,h.z)*.35;
    vec2 k=h.xy-vec2(.17,-.055); s.c=mix(s.c,vec3(1.,.50,.60),exp(-dot(k,k)*300.)*step(.05,h.z)*.65); s.rough=.8; s.fuzz=.7; }
  else if(m<2.5){ s.c=pale; s.rough=.8; s.fuzz=.7; if(h.z>.1&&h.y<.05){ float w=min(abs(h.x)+step(-.06,h.y)*9.,9.); s.c*=1.-.55*ss(.007,.002,w); } }
  else if(m<3.5){ s.c=vec3(.03,.02,.06); s.rough=.05; s.coat=1.; vec2 k=vec2(h.z-.155,h.y-.045); s.glow=(vec3(2.1)*ss(.020,.014,length(k-vec2(.018,.026)))+vec3(.8)*ss(.010,.006,length(k-vec2(-.020,-.020))))*(1.-J(3)); }
  else { s.c=vec3(1.,.42,.50); s.rough=.3; s.coat=.5; } }` };
