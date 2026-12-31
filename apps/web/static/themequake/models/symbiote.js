// something black and wet with too many teeth. joints: 0 how far open its mouth is
export default { show: { yaw: 0.42, pitch: 0.02, roll: -0.06, size: 0.44, up: -0.07, bg: "#c8d4cf", j: [0.8] }, R: 1.75, shape: `
float O(){ return .10+.20*J(0); }
float smile(vec3 p){ return p.y+.24-p.x*p.x*.42; }
vec2 map(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); float h=ell(p-vec3(0,.22,-.06),vec3(.60,.74,.66)); h=smin(h,ell(p-vec3(0,-.30,.10),vec3(.45,.42,.52)),.22); h=smin(h,cap(p,vec3(0,-.6,-.15),vec3(0,-1.2,-.3),.30),.25); h=smin(h,ell(p-vec3(0,-1.42,-.3),vec3(1.05,.42,.5)),.3); h=smin(h,ell(a-vec3(.26,.32,.42),vec3(.26,.12,.14)),.14); h-=.018*sin(p.y*7.+sin(p.x*5.)*2.)*ss(.3,-.4,p.z); 
  float m=smile(p),op=O(); float cut=max(max(abs(m)-op*(1.-ss(.25,.50,abs(p.x))*.95),-(p.z-.02)),abs(p.x)-.52); vec2 r=vec2(smax(h,-cut,.045),1.);
  vec3 in1=p-vec3(0,-.16,-.02); r=U(r,vec2(ell(in1,vec3(.45,.40,.44)),2.)); 
  // two rows of needles along the lips
  for(int k=0;k<2;k++){ float s=k==0?1.:-1.; float n=k==0?.092:.105; float i=clamp(floor(p.x/n+.5),-4.,4.),x=i*n; float z=sqrt(max(1.-x*x/.27,.02))*.53+.055; float ly=-.24+x*x*.42+s*op*(1.-ss(.25,.50,abs(x))*.95); float L=op*(1.05+.75*hash(vec2(i,s+3.)))*(1.-abs(i)*.08); vec3 q=p-vec3(x,ly+s*.03,z); float t=cone(q,vec3(0),vec3((hash(i+s)-.5)*.03,-s*(L+.03),.03),.036,.002); r=U(r,vec2(t*.8,3.)); }
  // tongue
  vec3 t=p-vec3(0,-.34,.36); float q=sat(t.z/.62); float cx=sin(q*3.4)*.16,cy=-.42*q*q+.12*sin(q*3.1); float tg=(length(vec2((t.x-cx)*.62,t.y-cy))-mix(.085,.018,q*q)); tg=max(tg,max(-t.z-.1,t.z-.66)); if(J(0)>.3) r=U(r,vec2(tg*.55,4.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ if(m<1.5){ s.c=vec3(.012,.013,.017); s.rough=.2; s.coat=1.; float v=fbm(p*5.); n=normalize(n+(vec3(vn(p*7.),vn(p*7.+9.),vn(p*7.+5.))-.5)*.22);
    vec2 e=vec2(abs(p.x)-.25,p.y-.33); e=mul(e,-.62); e.x/=1.+.3*e.y; float w=.17-.22*max(e.x,0.); float d=length(e/vec2(.27,max(w,.03)))-1.+.22*sin(atan(e.y,e.x)*9.)*ss(.05,.25,e.x); if(p.z>.1&&d<.12){ float k=ss(.05,-.05,d); s.c=mix(s.c,vec3(.93,.95,.97),k); s.glow=vec3(.32)*k; s.rough=.3; } }
  else if(m<2.5){ s.c=vec3(.16,.006,.02); s.rough=.35; s.coat=.6; } else if(m<3.5){ s.c=vec3(.93,.90,.78); s.rough=.2; s.coat=.8; } else { s.c=vec3(.78,.05,.10); s.rough=.3; s.coat=1.; n=normalize(n+(vec3(vn(p*40.))-.5)*.2); } }` };
