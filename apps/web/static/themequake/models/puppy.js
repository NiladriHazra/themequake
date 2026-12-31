// faces the front. joints: 0-3 legs (front l r, back l r), 4 tail, 5 head nod, 6 bow, 7 mouth, 8 ears, 9 blink, 10 head turn, 11 head tilt
export default { show: { yaw: -0.5, pitch: 0.12, size: 0.34, up: -0.02, floor: 0.68, bg: "#f3b53a", j: [0,0,0,0,0.3,0,0,0.6] }, R: 1.45, shape: `
vec3 headOf(vec3 p){ p.y+=J(6)*.36; p-=vec3(0,.36,.34); p.xz=mul(p.xz,J(10)); p.yz=mul(p.yz,J(5)); p.xy=mul(p.xy,J(11)); return p-vec3(0,.2,.1); }
vec2 map(vec3 p){ vec3 b=p; b.y+=J(6)*.36*ss(-.35,.4,p.z); float y=-.12;
  float d=cone(b,vec3(0,y,.22),vec3(0,y-.01,-.42),.285,.27); d=smin(d,ell(b-vec3(0,y+.02,.36),vec3(.25,.29,.2)),.12);
  for(int i=0;i<4;i++){ float s=i%2==0?-1.:1.,f=i<2?1.:-1.,a=J(i); vec3 h=vec3(s*.165,y-.12,f>0.?.3:-.46); vec3 q=b-h; q.yz=mul(q.yz,a); float ln=f>0.?.4-J(6)*.3:.4; vec3 k=vec3(0,-ln*.52,f>0.?.01:-.05),e=vec3(0,-ln,f>0.?.01:.0);
    if(f<0.) d=smin(d,ell(b-h-vec3(s*.03,.03,.02),vec3(.15,.2,.19)),.08); float l=min(cone(q,vec3(0),k,.115,.095),cone(q,k,e,.095,.088)); l=smin(l,ell(q-e-vec3(0,-.02,.05+(f>0.?J(6)*.12:0.)),vec3(.108,.078,.15)),.05); d=smin(d,l,.07); }
  vec3 t=b-vec3(0,y+.14,-.62); t.xy=mul(t.xy,J(4)*ss(0.,.3,length(t))); d=smin(d,min(cone(t,vec3(0),vec3(0,.2,-.13),.075,.065),cone(t,vec3(0,.2,-.13),vec3(0,.4,-.06),.065,.035)),.07);
  vec3 q=headOf(p); d=smin(d,cone(b,vec3(0,y+.1,.34),vec3(0,.36-J(6)*.0,.4),.21,.2),.1);
  float h=ell(q,vec3(.40,.36,.355)); vec3 a=vec3(abs(q.x),q.yz); h=smin(h,ell(a-vec3(.14,-.13,.24),vec3(.17,.14,.17)),.08); h=smin(h,ell(q-vec3(0,-.08,.36),vec3(.19,.135,.2)),.09); h=smin(h,ell(a-vec3(.15,.19,.24),vec3(.13,.08,.1)),.07);
  float jaw=ell(q-vec3(0,-.215-J(7)*.09,.30),vec3(.125,.06,.17)); h=smin(h,jaw,.03); h=smax(h,-ell(q-vec3(0,-.185-J(7)*.03,.38),vec3(.02+.09*sat(J(7)*3.),.002+.055*J(7),.17)),.02); h+=.008*ss(.012,.0,abs(q.x))*ss(.0,-.09,q.y)*ss(.3,.45,q.z);
  d=smin(d,h,.05); vec2 r=vec2(d,1.);
  vec3 e=a-vec3(.33,.2,-.02); e.xy=mul(e.xy,-.42-J(8)); e.x-=.03; float ear=ell(e-vec3(.05,-.2,.02),vec3(.075,.29,.17)); ear=smin(ear,ell(e-vec3(0,-.02,0),vec3(.09,.1,.13)),.08); r=U(r,vec2(ear,2.));
  r=U(r,vec2(ell(q-vec3(0,.0,.55),vec3(.092,.066,.058)),3.)); r=U(r,vec2(ell(a-vec3(.152,.06,.312),vec3(.066,.078*(1.-.9*J(9)),.05)),4.));
  if(J(7)>.02) r=U(r,vec2(ell(q-vec3(0,-.215-J(7)*.05,.40+J(7)*.04),vec3(.07,.02,.13)),5.));
  vec3 c=b-vec3(0,.12,.36); c.yz=mul(c.yz,-.35); r=U(r,vec2(ring(c,.222,.034),6.)); r=U(r,vec2(max(length(c.xy-vec2(0,-.09))-.062,abs(c.z-.245)-.012)-.006,7.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 q=headOf(p),a=vec3(abs(q.x),q.yz); vec3 tan1=vec3(.93,.56,.22),cream=vec3(1.,.9,.76);
  if(m<1.5){ float w=ss(.02,-.05,ell(q-vec3(0,-.12,.36),vec3(.2,.17,.3))); w=max(w,ss(.05,-.03,abs(q.x)-.045-.1*ss(.1,.4,q.y))*step(-.2,q.y)*step(.0,q.z)); w=max(w,ss(-.40,-.44,p.y)); w=max(w,ss(.06,-.04,ell(p-vec3(0,-.2+J(6)*-.3,.52),vec3(.2,.3,.2)))); w=max(w,ss(.08,.14,p.y)*ss(-.68,-.72,p.z)); s.c=mix(tan1,cream,w); s.c*=1.-.35*ss(.05,.0,ell(a-vec3(.15,.06,.31),vec3(.075,.085,.06)))*(1.-w*.4); s.rough=.62; s.fuzz=.55; s.coat=.1; }
  else if(m<2.5){ s.c=vec3(.56,.26,.1); s.rough=.6; s.fuzz=.6; } else if(m<3.5){ s.c=vec3(.03,.02,.025); s.rough=.3; s.coat=1.; }
  else if(m<4.5){ s.c=vec3(.025,.013,.01); s.rough=.12; s.coat=1.; vec2 k=(a.xy-vec2(.152,.06)); vec2 g=vec2(q.x<0.?k.x-.018:k.x+.022,k.y-.03); s.glow=vec3(1.5)*ss(.022,.015,length(g))+vec3(.20,.09,.03)*ss(.05,.03,length(k+vec2(0,.02)))*ss(.02,.04,length(k)); }
  else if(m<5.5){ s.c=vec3(.95,.34,.36); s.rough=.3; s.coat=.7; } else if(m<6.5){ s.c=vec3(.06,.42,.9); s.rough=.35; s.coat=.6; } else { s.c=vec3(1.,.74,.3); s.metal=1.; s.rough=.2; } }` };
