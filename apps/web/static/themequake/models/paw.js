// a cat's forepaw seen from above, the arm running up out of the picture. joints: 0 toes apart, 1 claws out, 2 toes bent, 3 4 5 the colour of the coat, 6 wrist
export default { show: { yaw: 0.2, pitch: 0.2, size: 0.3, up: 0, bg: "#f0a59a", j: [0.3,0.6,0,0.5,0.3,0.15,0] }, R: 2.0, hair: { fine: 118, comb: `vec4 hair(float m,vec3 p){ if(m>1.5) return vec4(0); float toe=ss(-.80,-1.0,p.y); return vec4(mix(vec3(p.x*.5,-1.,.05),vec3(p.x*.2,-.9,-.25),toe),mix(mix(.050,.066,ss(-.3,1.,p.y)),.026,toe)); }` }, shape: `
// the middle of each toe, and which way it points
void toeAt(float i,out vec3 a,out vec3 b,out vec3 c){ float x=i-1.5,s=J(0),far=abs(x)-.5; float X=x*(.150+.050*s); a=vec3(x*.118,-1.02,.02); b=vec3(X,-1.20+far*.075-.012*s,.085+.025*J(2)); c=vec3(X*1.06+x*.012*s,-1.345+far*.085-.05*s+.03*J(2),-.005-.05*J(2)); }
vec3 bend(vec3 p){ float k=ss(-.35,-1.1,p.y)*J(6); p.z+=k*.34; return p; }
vec2 map(vec3 p){ p=bend(p);
  // forearm, wrist, the back of the hand
  float d=cone(p*vec3(1.,1.,1.12),vec3(0.,-.55,0.),vec3(.03,2.4,.03),.205,.37); d=smin(d,ell(p-vec3(0.,-.93,.015),vec3(.285,.30,.17)),.16); d=smin(d,ell(p-vec3(.0,-.60,-.02),vec3(.225,.22,.19)),.12);
  float t=1e3,cl=1e3; for(int i=0;i<4;i++){ vec3 a,b,c; toeAt(float(i),a,b,c); float e=smin(cone(p,a,b,.088,.100),ell(p-mix(b,c,.55),vec3(.098,.118,.092)),.05); t=smin(t,e,.012);
    // each claw slides out of its sheath and hooks down
    float o=J(1); if(o>.01){ vec3 q=p-c-vec3(0.,-.055,.035); float L=.045+.125*o; float v=sat(-q.y/L); q.z+=v*v*.12*o; q.x+=.0; float w=mix(.034,.003,pow(v,.9)); cl=min(cl,length(vec3(q.x*1.35,q.y+v*L,q.z))-w); } }
  d=smin(d,t,.045); return U(vec2(d*.86,1.),vec2(cl*.7,2.)); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 q=bend(p);
  if(m<1.5){ vec3 base=vec3(J(3),J(4),J(5)); float v=vn(q*19.)*.6+vn(q*47.)*.4; 
    // tabby: soft rings round the arm, broken on top, and a white sock with an uneven edge
    float w=q.y*8.6+sin(q.x*5.+1.)*.55+vn(q*3.2)*1.3; float ring=ss(.42,.80,.5+.5*sin(w))*(.6+.4*vn(q*vec3(7.,3.,7.)+3.)); vec3 c=base*mix(.82,1.16,v); c=mix(c,base*vec3(.46,.36,.30),ring*.95); c=mix(c,base*1.25+.05,ss(-.05,-.2,q.z)*.5);
    float sock=ss(-.80,-.90,q.y+(vn(vec3(q.xy*7.,2.))-.5)*.22-.05*cos(q.x*9.)); c=mix(c,vec3(.86,.81,.74)*mix(.86,1.05,v),sock);
    s.c=c; s.rough=.7; s.fuzz=.35; s.coat=.25; 
    // the fold between the toes is in shade
    float near1=1e3,near2=1e3; for(int i=0;i<4;i++){ vec3 a,b,e; toeAt(float(i),a,b,e); float l=abs(q.x-mix(a.x,e.x,sat((a.y-q.y)/.32))); if(l<near1){ near2=near1; near1=l; } else near2=min(near2,l); } s.c*=1.-.50*ss(.035,.0,near2-near1)*ss(-1.02,-1.14,q.y); }
  else { float v=sat(vn(q*40.)); s.c=mix(vec3(.80,.68,.56),vec3(.93,.88,.80),v); s.rough=.18; s.coat=.9; } }` };
