// joints: 0 charge
export default { show: { yaw: -0.55, pitch: 0.3, roll: -0.5, size: 0.27, up: 0.03, bg: "#26303d", rim: [0.05, 0.12, 0.2], j: [0.35] }, R: 1.5, shape: `
float slab(vec3 p){ float h=box3(p,vec3(.62,.36,.36),.02); h=max(h,(abs(p.y)+abs(p.z))*.7071-.425); return max(h,(abs(p.x)+max(abs(p.y),abs(p.z)))*.7071-.645); }
vec2 map(vec3 p){ p.y-=.55; float h=slab(p); h=max(h,-(abs(abs(p.x)-.40)-.013)); h=min(h,slab(p*1.03)/1.03+.0);
  float in1=max(box3(p-vec3(0,0,sign(p.z)*.36),vec3(.3,.25,.018),.01),0.); h=max(h,-box3(vec3(abs(p.x),p.y,abs(p.z))-vec3(0,0,.372),vec3(.31,.245,.026),.012)); h=max(h,-box3(vec3(p.x,abs(p.y),p.z)-vec3(0,.372,0),vec3(.31,.026,.245),.012));
  vec3 q=p+vec3(0,1.05,0); float r=length(q.xz),a=atan(q.z,q.x),g=max(r-.082-.012*abs(sin(q.y*17.+a*.5)),abs(q.y)-.68)*.75;
  float col=max(r-.125,abs(p.y+.41)-.07)-.01; col=min(col,max(r-.105,abs(p.y+1.72)-.06)-.018); col=min(col,ell(p+vec3(0,1.84,0),vec3(.11,.07,.11)));
  vec3 s=p+vec3(0,2.02,0); float st=(length(vec2(length(s.xy*vec2(1.25,1.))-.15,s.z))-.02)*.75; return U(U(vec2(h,1.),vec2(col,3.)),U(vec2(g,2.),vec2(st,2.))); }
float knot(vec2 q){ float a=atan(q.y,q.x),r=length(q),w=.028; float s=0.; for(int i=0;i<3;i++){ vec2 c=mul(q,float(i)*2.0944)-vec2(0,.062); s=max(s,ss(w*.5,w*.2,abs(length(c)-.098))); } return max(s,ss(w*.5,w*.2,abs(r-.185))); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 q=p-vec3(0,.55,0); float br=vn(vec3(q.x*4.,q.y*90.,q.z*90.)),w=fbm(q*5.);
  if(m<1.5){ s.metal=1.; s.c=mix(vec3(.46,.48,.52),vec3(.78,.8,.84),w); s.rough=.26+.22*w+.1*br; n=normalize(n+(vec3(0,br,br)-.5)*.05);
    vec2 u=abs(q.z)>.3?q.xy:abs(q.y)>.3?q.xz:q.zy; float k=abs(q.x)<.31?knot(u):abs(q.x)>.6?knot(u*1.05):0.; float r=0.; if(abs(q.x)>.41&&abs(q.x)<.6){ float c=abs(q.z)>.3?q.y:q.z; vec2 g=vec2(abs(q.x)-.505,fract(c*5.+.5)-.5); r=ss(.012,.004,min(abs(g.x+g.y*.05)-.0,abs(abs(g.x)-abs(g.y)*.09)))*ss(.4,.36,abs(g.y))*ss(.31,.29,abs(c)); }
    k=max(k,r); s.c*=1.-.72*k; s.rough+=.25*k; s.glow=u_rim*k*4.*J(0); }
  else if(m<2.5){ float a=atan(p.z,p.x),c=abs(sin((q.y+1.05)*17.+a*.5)); s.c=mix(vec3(.10,.04,.02),vec3(.42,.2,.09),c)*(.75+.5*vn(p*40.)); s.rough=.55; s.fuzz=.15; }
  else { s.c=vec3(.86,.66,.36); s.metal=1.; s.rough=.24+.2*w; } }` };
