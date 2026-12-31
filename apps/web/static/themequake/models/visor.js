// a ruby visor that is already on. joints: 0 how hot
export default { show: { yaw: -0.5, pitch: 0.2, roll: 0.1, size: 0.42, up: -0.02, bg: "#f2c230", rim: [0.25, 0.02, 0.0], j: [1] }, R: 1.35, shape: `
// half a hoop, thick at the front and thin at the ears
vec2 map(vec3 p){ p.z+=.35; float a=atan(p.x,p.z),r=length(p.xz*vec2(1.,.92)); float f=ss(1.75,.55,abs(a)); float hy=mix(.075,.235,f)-.05*ss(.16,.0,abs(a))*step(p.y,0.); vec2 q=abs(vec2(r-.92,p.y))-vec2(mix(.03,.085,f),hy)+.03; float b=length(max(q,0.))+min(max(q.x,q.y),0.)-.03; b=max(b,-(p.z+.42)); 
  float sl=mix(.0,.088,ss(1.18,1.0,abs(a))); vec2 k=abs(vec2(r-1.02,p.y))-vec2(.09,sl)+.02; float cut=length(max(k,0.))+min(max(k.x,k.y),0.)-.02; if(abs(a)<1.2) b=smax(b,-cut,.018); vec2 o=vec2(b*.8,1.); vec2 g=abs(vec2(r-.925,p.y))-vec2(.045,.095); float l=max(max(g.x,g.y),(abs(a)-1.14)*.8); o=U(o,vec2(l*.85,2.));
  vec3 e=vec3(abs(p.x)-.96,p.y,p.z+.12); return U(o,vec2(rod(e.yxz,.115,.04)-.025,3.)); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ if(m<1.5){ s.metal=1.; s.c=vec3(.97,.74,.34); s.rough=.16+.1*vn(p*8.); } else if(m<2.5){ float y=abs(p.y)/.088,a=atan(p.x,p.z+.35); s.c=vec3(.5,.01,.01); s.rough=.08; s.coat=1.; float c=exp(-y*y*2.8); s.glow=(vec3(1.3,.04,.02)+vec3(2.6,1.1,.5)*c*c*(.55+.45*vn(vec2(a*9.,1.))))*J(0); } else { s.c=vec3(.13); s.metal=.8; s.rough=.3; } }` };
