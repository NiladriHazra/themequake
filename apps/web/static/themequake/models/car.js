// a little coupe, nose to the front. joints: 0 wheels, 1 steering, 2 lights, 3 nose dive, 4 lean
export default { show: { yaw: -0.75, pitch: 0.24, size: 0.34, up: 0.02, floor: 0.44, bg: "#1d2b53", rim: [0.05, 0.08, 0.2], j: [0.1, 0.25, 1] }, R: 1.6, shape: `
vec3 bodyOf(vec3 p){ p.yz=mul(p.yz,J(3)); p.xy=mul(p.xy,J(4)); return p; }
float wheelAt(vec3 p,out vec3 q){ vec3 a=vec3(abs(p.x),p.yz); q=a-vec3(.5,-.2,p.z>0.?.78:-.76); if(p.z>0.) q.xz=mul(q.xz,-J(1)*(p.x>0.?1.:-1.)); return length(q.yz); }
vec2 map(vec3 p){ vec3 b=bodyOf(p),a=vec3(abs(b.x),b.yz); 
  // low body: a long soft bar that swells over each wheel
  float w=.5-.06*ss(.3,1.25,abs(b.z)); float top=.13-.07*ss(.5,1.25,b.z)-.05*ss(-.8,-1.25,b.z); float d=box3(b-vec3(0,-.09,0),vec3(w,.2+.0*top,1.2),.17); d=smax(d,b.y-top,.12);
  d=smin(d,ell(a-vec3(.4,-.0,.78),vec3(.2,.2,.36)),.1); d=smin(d,ell(a-vec3(.4,.02,-.74),vec3(.22,.22,.42)),.12);
  vec3 c=b-vec3(0,.12,-.24); float cab=ell(c,vec3(.44,.34,.76)); cab=smax(cab,abs(b.x)-.43+.3*max(b.y-.1,0.),.06); d=smin(d,cab,.07);
  vec3 q; float r=wheelAt(p,q); d=smax(d,-max(r-.262,.2-abs(p.x)+.0),.025); 
  d+=.012*ss(.012,.0,abs(abs(b.z+.02)-.36))*ss(.3,.5,abs(b.x)+.12)*step(-.2,b.y)*step(b.y,.13); vec2 o=vec2(d*.85,1.);
  float gl=smax(cab-.006,-(b.y-.17),.02); gl=smax(gl,-(abs(abs(b.z+.26)-.0)-.035+step(.3,0.)),.01); gl=max(gl,-(.035-abs(abs(b.x)-(.355-.18*max(b.y-.1,0.)))-step(abs(b.z+.24),.46)*.0)*step(.32,abs(b.z+.24))); if(gl<o.x+.004) o=U(vec2(o.x+.004,1.),vec2(gl*.85,2.));
  float ty=smax(r-.225,abs(q.x)-.085,.05); ty=smax(ty,-smax(r-.145,-(q.x-.055),.02),.01); o=U(o,vec2(ty,3.)); float an=atan(q.z,q.y)+J(0); float hub=max(r-.15,abs(q.x-.02)-.045); hub=max(hub,-max(abs(mod(an,TAU/5.)-PI/5.)*r-.036,abs(r-.095)-.035)); hub=min(hub,ell(q-vec3(.07,0,0),vec3(.03,.045,.045))); o=U(o,vec2(hub*.8,4.));
  o=U(o,vec2(ell(a-vec3(.35,.045,1.06),vec3(.105,.1,.075)),5.)); o=U(o,vec2(box3(a-vec3(.27,.0,-1.185),vec3(.14,.03,.03),.02),6.));
  float br=min(box3(b-vec3(0,-.19,1.2),vec3(.46,.035,.04),.03),box3(b-vec3(0,-.17,-1.2),vec3(.46,.035,.04),.03)); o=U(o,vec2(br,4.)); o=U(o,vec2(ell(a-vec3(.52,.2,.2),vec3(.07,.05,.04)),1.)); return o; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 b=bodyOf(p),a=vec3(abs(b.x),b.yz);
  if(m<1.5){ s.c=vec3(.93,.12,.07); float st=ss(.012,.008,abs(a.x-.1)-.045)*step(.02,b.y); s.c=mix(s.c,vec3(1.,.93,.82),st); s.rough=.3; s.coat=1.; } else if(m<2.5){ s.c=vec3(.02,.03,.05); s.rough=.06; s.coat=1.; } else if(m<3.5){ s.c=vec3(.028,.028,.032); s.rough=.75; s.fuzz=.1; }
  else if(m<4.5){ s.c=vec3(.9,.91,.94); s.metal=1.; s.rough=.12; } else if(m<5.5){ s.c=vec3(1.,.96,.85); s.rough=.08; s.coat=1.; s.glow=vec3(2.6,2.2,1.5)*J(2)*ss(.12,.02,length(a.xy-vec2(.35,.045))); } else { s.c=vec3(.7,.02,.02); s.coat=1.; s.glow=vec3(2.6,.12,.06)*J(2); } }` };
