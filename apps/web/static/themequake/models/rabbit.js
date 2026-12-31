// faces the front. joints: 0 stretch (1 in the air), 1 ears back, 2 blink, 3 head nod, 4 head turn
export default { show: { yaw: 0.55, pitch: 0.12, size: 0.34, up: -0.08, floor: 0.78, bg: "#c9d3e6" }, R: 1.5, shape: `
vec3 headOf(vec3 p){ p-=vec3(0,.2-J(0)*.06,.26+J(0)*.16); p.xz=mul(p.xz,J(4)); p.yz=mul(p.yz,J(3)); return p-vec3(0,.12,.08); }
vec2 map(vec3 p){ float s=J(0); vec3 a=vec3(abs(p.x),p.yz); vec3 b=p-vec3(0,-.36+s*.08,-.14); float d=ell(b,vec3(.37-.05*s,.40-.09*s,.42+.12*s)); d=smin(d,ell(p-vec3(0,-.2,.12+s*.08),vec3(.26,.3,.26)),.14);
  vec3 h=a-vec3(.25,-.52+s*.05,-.2-s*.14); h.yz=mul(h.yz,-s*.7); float hn=ell(h,vec3(.165,.255,.28)); hn=smin(hn,cone(h,vec3(.02,-.2,.0-s*.1),vec3(.03,-.23,.32-s*.7),.085,.08),.07); d=smin(d,hn,.05);
  vec3 f=a-vec3(.125,-.36,.22+s*.1); f.yz=mul(f.yz,s*1.15); float fl=cone(f,vec3(0),vec3(0,-.34,.06),.1,.08); fl=smin(fl,ell(f-vec3(0,-.37,.11),vec3(.085,.06,.115)),.04); d=smin(d,fl,.06);
  vec3 q=headOf(p),e=vec3(abs(q.x),q.yz); d=smin(d,cone(p,vec3(0,-.1,.12),vec3(0,.18,.28+s*.12),.2,.2),.1); float hd=ell(q,vec3(.31,.285,.30)); hd=smin(hd,ell(e-vec3(.095,-.1,.2),vec3(.13,.1,.12)),.06); hd=smin(hd,ell(q-vec3(0,-.03,.2),vec3(.12,.11,.13)),.06); hd+=.007*ss(.01,.0,abs(q.x))*ss(-.04,-.08,q.y)*ss(.15,.28,q.z); d=smin(d,hd,.04);
  vec3 t=e-vec3(.115,.21,-.05); t.yz=mul(t.yz,-.12-J(1)*1.15); t.xy=mul(t.xy,.17+(q.x>0.?.0:.0)); float g=t.y/.62; t.z-=-.05*g*g; float ear=ell(t-vec3(0,.34,0),vec3(.105,.4,.055)); float cup=ell(t-vec3(0,.35,.05),vec3(.06,.32,.045)); ear=smax(ear,-cup,.02); d=smin(d,ear,.045);
  float z=length(p-vec3(0,-.42,-.58-s*.1))-.13; if(z<.1) z-=.022*vn(p*24.); vec2 r=vec2(d,1.); r=U(r,vec2(z*.85,5.)); r=U(r,vec2(ell(e-vec3(.198,.055,.205),vec3(.05,.066*(1.-.9*J(2)),.05)),3.)); r=U(r,vec2(ell(q-vec3(0,.005,.325),vec3(.042,.028,.026)),4.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 q=headOf(p),e=vec3(abs(q.x),q.yz); s.c=vec3(.97,.945,.92); s.rough=.55; s.fuzz=.5; s.coat=.12;
  if(m<1.5){ vec3 t=e-vec3(.115,.21,-.05); t.yz=mul(t.yz,-.12-J(1)*1.15); t.xy=mul(t.xy,.17); float g=t.y/.62; t.z-=-.05*g*g; s.c=mix(s.c,vec3(1.,.5,.5),ss(.012,-.01,ell(t-vec3(0,.35,.045),vec3(.064,.32,.05)))*step(.23,q.y)); s.c=mix(s.c,vec3(1.,.62,.6),.55*ss(.09,.03,length(e-vec3(.23,-.06,.2)))); }
  else if(m<3.5){ s.c=vec3(.03,.012,.02); s.rough=.1; s.coat=1.; s.fuzz=0.; vec2 k=e.xy-vec2(.198,.055); vec2 g=vec2(q.x<0.?k.x-.01:k.x+.02,k.y-.026); s.glow=vec3(1.5)*ss(.018,.012,length(g)); }
  else if(m<4.5){ s.c=vec3(1.,.42,.46); s.rough=.3; s.coat=.6; } else { s.c=vec3(1.); s.fuzz=.9; } }` };
