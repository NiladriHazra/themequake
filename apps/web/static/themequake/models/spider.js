// a regal jumping spider: black velvet, white bands, turquoise jaws. joints: 0 step, 1 front legs up, 2 tuck, 3 chew
export default { show: { yaw: 0.35, pitch: 0.16, size: 0.35, up: -0.02, floor: 0.6, bg: "#f0a59a", rim: [0.05, 0.04, 0.09], j: [0,0.2] }, R: 1.5, shape: `
float fur(vec3 p){ vec3 q=vec3(p.x*38.,p.y*13.-abs(p.x)*6.,p.z*38.); return vn(q)*.65+vn(q*2.1+4.)*.45; }
void joint(float i,float s,out vec3 h,out vec3 k,out vec3 f){ float a=mix(-.95,1.0,i/3.),st=J(0)*TAU+i*PI*1.5+(s>0.?PI:0.); float on=step(.001,abs(J(0))),up=max(sin(st),0.)*.14*on; a+=cos(st)*.14*on; float L=.88-.1*abs(i-1.5),tk=J(2);
  h=vec3(.22,-.08,-.12+.13*i); f=vec3(.2+L*cos(a)*mix(1.,.42,tk),-.58+up+tk*.12,L*sin(a)*.95+.05); k=mix(h,f,.42)+vec3(.05,.40+up,0.); if(i>2.5){ f+=vec3(-.05,1.,.05)*J(1); k+=vec3(.12,.3,0.)*J(1); } }
vec2 legs(vec3 a,float sx){ vec2 r=vec2(1e3,0.); for(int i=0;i<4;i++){ vec3 h,k,f; joint(float(i),sx,h,k,f); float w=i==3?1.32:1.; vec3 m=mix(k,f,.52); float d=smin(cone(a,h,k,.075*w,.105*w),cone(a,k,m,.1*w,.066*w),.03); d=smin(d,cone(a,m,f,.062*w,.036*w),.012); d=min(d,ell(a-f-vec3(0,.01,.02),vec3(.055,.034,.07)*w)); if(d<r.x){ vec3 v=a-k,u=f-k; r=vec2(d,dot(a-h,k-h)/dot(k-h,k-h)<1.&&length(a-h)<length(k-h)?length(a-h)*.5:1.+sat(dot(v,u)/dot(u,u))); } } return r; }
vec2 map(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); float ab=ell(p-vec3(0,.12,-.52),vec3(.43,.41,.46)); float ce=ell(p-vec3(0,.04,.08),vec3(.41,.34,.36)); ce=smin(ce,ell(p-vec3(0,.09,.25),vec3(.39,.27,.2)),.08); float d=smin(ab,ce,.05);
  // brows: a tuft over every big eye
  d=smin(d,cap(a,vec3(.07,.245,.37),vec3(.22,.27,.33),.022),.05); d=smin(d,cone(a,vec3(.24,.25,.3),vec3(.36,.43,.27),.035,.004),.03);
  float pd=smin(cone(a,vec3(.2,-.16,.36),vec3(.25,-.2,.56),.055,.06),ell(a-vec3(.21,-.29+.05*sin(J(3)*8.),.6),vec3(.075,.085,.07)),.03); d=smin(d,pd,.02);
  d=smin(d,legs(a,p.x).x,.035); if(d<.12) d+=.026-.046*fur(p);
  vec2 r=vec2(d*.74,1.); vec3 c=a-vec3(.082,-.2,.42); c.xy=mul(c.xy,.1); r=U(r,vec2(ell(c,vec3(.088,.165,.085)),3.)); r=U(r,vec2(cone(a,vec3(.07,-.34,.46),vec3(.03,-.4,.47),.024,.004),4.));
  r=U(r,vec2(length(a-vec3(.142,.085,.378))-.142,2.)); r=U(r,vec2(length(a-vec3(.335,.13,.28))-.077,2.)); r=U(r,vec2(length(a-vec3(.335,.23,.06))-.048,2.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 a=vec3(abs(p.x),p.yz);
  if(m<1.5){ float v=fur(p); s.c=mix(vec3(.018,.016,.026),vec3(.20,.17,.23),ss(.35,.95,v)); vec3 w=vec3(1.,.96,.9)*mix(.62,1.,v),o=vec3(1.,.42,.1)*mix(.6,1.1,v); vec2 lg=legs(a,p.x); float e=(v-.5)*.09;
    // white on the brow, the cheeks and the pads, rings down the legs, spots on the back
    if(lg.x<.05){ float u=lg.y; s.c=mix(s.c,w,max(ss(.06,.03,abs(u-1.02+e)),max(ss(.05,.025,abs(u-1.52+e)),ss(1.84,1.9,u+e)))); }
    else { s.c=mix(s.c,w,ss(.2,.225,p.y+e)*ss(.45,.40,a.x)*ss(.18,.24,p.z)*ss(.4,.33,p.y)); s.c=mix(s.c,w,ss(-.02,-.09,p.y+e)*ss(.17,.21,a.x)*ss(.2,.3,p.z)); s.c=mix(s.c,o,ss(.02,-.02,length((p-vec3(0,.5,-.6)).xz*vec2(1.,.75))-.13+e)); s.c=mix(s.c,w,ss(.02,-.02,length(a-vec3(.24,.42,-.42))-.075+e)); s.c=mix(s.c,w,ss(.03,-.0,abs(length(p-vec3(0,.1,-.2))-.36)+e)*ss(.0,.2,p.y)*ss(-.1,-.2,p.z)); }
    s.rough=.75; s.fuzz=.55; }
  else if(m<2.5){ s.c=vec3(.01,.008,.016); s.rough=.05; s.coat=1.; if(a.x<.29&&p.z>.3){ vec2 k=a.xy-vec2(.142,.085); float x=p.x<0.?-1.:1.,r=length(k+vec2(0,.02)); s.glow=vec3(1.9)*ss(.036,.028,length(vec2(k.x*x+.042,k.y-.052)))+vec3(1.)*ss(.016,.011,length(vec2(k.x*x-.034,k.y+.035)))+mix(vec3(.02,.22,.26),vec3(.30,.10,.03),ss(-.06,.08,k.y))*ss(.115,.085,r)*ss(.05,.075,r)*1.1; } }
  else if(m<3.5){ float g=dot(n,vec3(0,.3,1.)); s.metal=1.; s.c=mix(vec3(.12,.25,.95),vec3(.05,.95,.62),ss(.4,1.05,g+.25*sin(p.y*16.))); s.c=mix(s.c,vec3(.6,.2,.9),ss(.55,.2,g)); s.rough=.24; n=normalize(n+(vec3(vn(p*60.))-.5)*.16); }
  else { s.c=vec3(.03,.01,.01); s.rough=.12; s.coat=1.; } }` };
