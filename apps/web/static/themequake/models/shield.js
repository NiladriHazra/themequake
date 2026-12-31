// a shield with the sun on it. at night it is the moon. joints: 0 how far into night
export default { show: { yaw: -0.5, pitch: 0.22, roll: 0.1, size: 0.36, bg: "#e9e2d6" }, R: 1.12, shape: `
vec2 map(vec3 p){ float r=length(p.xy),R=2.1; float dome=abs(length(p+vec3(0,0,R-.30))-R)-.022; float d=smax(smax(dome,r-1.,.03),-p.z-.5,.02); d=min(d,length(vec2(r-.985,p.z-.03))-.034);
  float g=min(min(abs(r-.79),abs(r-.6)),abs(r-.41)); d+=.012*ss(.014,.0,g); vec3 b=p-vec3(0,0,.30); float boss=ell(b,vec3(.335,.335,.085)); d=smin(d,boss,.03);
  float a=atan(p.y,p.x); vec3 v=p; float st=mod(a+PI/16.,PI/8.)-PI/16.; v.xy=r*vec2(cos(st),sin(st)); d=min(d,ell(v-vec3(.885,0,.11),vec3(.022,.022,.03))); return vec2(d*.9,1.); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ float r=length(p.xy),a=atan(p.y,p.x),nt=J(0); float br=vn(vec3(r*150.,a*3.,1.)),sc=vn(vec3(p.xy*3.,2.)); s.metal=.88; s.rough=.2+.1*br+.12*sc; n=normalize(n+vec3(p.xy/max(r,.01),0.)*(br-.5)*.09);
  vec3 red=mix(vec3(.92,.12,.06),vec3(.10,.13,.42),nt),pale=mix(vec3(.98,.86,.66),vec3(.72,.76,.86),nt),gold=mix(vec3(1.,.62,.12),vec3(.93,.94,1.),nt); s.c=r>.79?red:r>.6?pale:r>.41?red:pale; if(p.z<-.0&&n.z<0.) s.c=vec3(.5,.45,.4);
  if(r<.41){ s.c=mix(vec3(.12,.2,.55),vec3(.05,.06,.16),nt); float ray=mod(a+PI/12.,PI/6.)-PI/12.; float sun=min(r-.17,max(abs(ray)*r-.032*(1.-(r-.17)/.17),max(r-.31,.19-r))); float moon=max(r-.245,-(length(p.xy-vec2(.11,.06))-.2)); float e=mix(sun,moon,nt); float k=ss(.006,-.006,e); s.c=mix(s.c,gold,k); s.glow=gold*k*.12; }
  s.rough+=.3*ss(.62,.8,fbm(p*9.))*.5; s.coat=.35; }` };
