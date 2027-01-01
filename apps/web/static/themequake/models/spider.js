// @ts-nocheck
// a jumping spider, drawn from the real thing: slate coat, pale bands, green jaws. joints: 0 step, 1 front legs up, 2 tuck, 3 chew
// where every leg bends is the same for the whole picture, so it is worked out once: hip, knee, ankle, heel, toe, and a ball around them all
/** @param {any} j */
function bones(j) {
  const out = new Float32Array(192);
  /** @type {(a: any, b: any, k: number) => any} */
  const mix = (a, b, k) => a.map((/** @type {number} */ v, /** @type {number} */ n) => v + (b[n] - v) * k);
  /** @type {(a: any, b: any, k?: number) => any} */
  const add = (a, b, k = 1) => a.map((/** @type {number} */ v, /** @type {number} */ n) => v + b[n] * k);
  const on = Math.abs(j[0]) >= 0.001 ? 1 : 0, tuck = j[2];
  for (let side = 0; side < 2; side++)
    for (let i = 0; i < 4; i++) {
      const st = j[0] * Math.PI * 2 + i * Math.PI * 1.5 + side * Math.PI, up = Math.max(Math.sin(st), 0) * 0.13 * on;
      const a = -1.02 + (2.04 * i) / 3 + Math.cos(st) * 0.14 * on, long = 1.06 - 0.12 * Math.abs(i - 1.5);
      const h = [0.2, -0.07, -0.1 + 0.115 * i];
      let f = [0.2 + long * Math.cos(a) * (1 - 0.58 * tuck), -0.58 + up + tuck * 0.12, long * Math.sin(a) * 0.95 + 0.05];
      let k = add(mix(h, f, 0.36), [0.02, 0.36 + up, 0]), m = add(mix(h, f, 0.74), [0.05, 0.17 + up * 0.6, 0]);
      if (i === 3) (f = add(f, [-0.05, 1, 0.05], j[1])), (m = add(m, [0.1, 0.62, 0.02], j[1])), (k = add(k, [0.1, 0.24, 0], j[1]));
      const all = [h, k, m, mix(m, f, 0.62), f], mid = [0, 1, 2].map((n) => (Math.min(...all.map((v) => v[n])) + Math.max(...all.map((v) => v[n]))) / 2);
      const o = (side * 4 + i) * 24;
      all.forEach((v, n) => out.set(v, o + n * 4));
      out.set([...mid, Math.max(...all.map((v) => Math.hypot(...add(v, mid, -1)))) + 0.09], o + 20);
    }
  return out;
}
export default { bones, show: { yaw: 0.35, pitch: 0.3, size: 0.35, up: -0.02, floor: 0.6, bg: "#f0a59a", rim: [0.05, 0.04, 0.09], j: [0,0.2] }, R: 1.6, hair: { fine: 125, comb: `vec4 hair(float m,vec3 p){ if(m>1.5) return vec4(0); vec3 a=vec3(abs(p.x),p.yz); vec2 g=p==seen?told:legs(a,p.x,1e3); if(isLeg(p,g.x)) return vec4(vec3(sign(p.x)*.5,-.9,.1),.018*ss(2.95,2.4,g.y)+.008);
  float face=ss(.24,.34,p.z)*ss(.33,.24,p.y); return vec4(mix(vec3(p.x*.6,-.25,-1.),vec3(p.x*.4,-1.,.1),face),mix(mix(.040,.055,ss(-.1,-.4,p.z)),.028,face)); }` }, shape: `
uniform vec4 u_bones[48]; vec3 seen=vec3(1e3); vec2 told=vec2(1e3,0.);
// x: how far, y: which part of the leg and how far along it. a leg further off than most is not looked at
void leg(vec3 a,float w,vec4 h_,vec4 k_,vec4 m_,vec4 t_,vec4 f_,vec4 b,inout vec2 r){ if((length(a-b.xyz)-b.w)*.92<r.x){ vec3 h=h_.xyz,k=k_.xyz,m=m_.xyz,t=t_.xyz,f=f_.xyz;
  float d=smin(cone(a,h,k,.050*w,.070*w),cone(a,k,m,.064*w,.044*w),.022); d=smin(d,cone(a,m,t,.039*w,.026*w),.012); d=smin(d,cone(a,t,f,.026*w,.020*w),.008);
  if(d<r.x){ float q1=sat(dot(a-h,k-h)/dot(k-h,k-h)),q2=sat(dot(a-k,m-k)/dot(m-k,m-k)),q3=sat(dot(a-m,f-m)/dot(f-m,f-m)); r=vec2(d,q3>0.?2.+q3:q2>0.?1.+q2:q1); } } }
vec2 legs(vec3 a,float sx,float most){ vec2 r=vec2(most,0.); if(sx>0.){ leg(a,1.,u_bones[24],u_bones[25],u_bones[26],u_bones[27],u_bones[28],u_bones[29],r); leg(a,1.,u_bones[30],u_bones[31],u_bones[32],u_bones[33],u_bones[34],u_bones[35],r); leg(a,1.,u_bones[36],u_bones[37],u_bones[38],u_bones[39],u_bones[40],u_bones[41],r); leg(a,1.28,u_bones[42],u_bones[43],u_bones[44],u_bones[45],u_bones[46],u_bones[47],r); } else { leg(a,1.,u_bones[0],u_bones[1],u_bones[2],u_bones[3],u_bones[4],u_bones[5],r); leg(a,1.,u_bones[6],u_bones[7],u_bones[8],u_bones[9],u_bones[10],u_bones[11],r); leg(a,1.,u_bones[12],u_bones[13],u_bones[14],u_bones[15],u_bones[16],u_bones[17],r); leg(a,1.28,u_bones[18],u_bones[19],u_bones[20],u_bones[21],u_bones[22],u_bones[23],r); } return r; }
// everything that is not a leg, near enough to say whose skin a point belongs to
float trunk(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); return min(min(ell(p-vec3(0,.07,-.62),vec3(.35,.31,.47)),ell(p-vec3(0,.03,.08),vec3(.36,.28,.38))),cap(a,vec3(.19,-.14,.34),vec3(.215,-.26,.53),.045)); }
bool isLeg(vec3 p,float d){ return d<.12&&d<trunk(p); }
vec2 map(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); float ab=ell(p-vec3(0,.07,-.62),vec3(.35,.31,.47)); float ce=ell(p-vec3(0,.02,.04),vec3(.35,.28,.37)); ce=smin(ce,ell(p-vec3(0,.07,.22),vec3(.355,.235,.2)),.09); float d=smin(ab,ce,.03);
  d=smin(d,cone(a,vec3(.25,.24,.27),vec3(.30,.33,.25),.020,.003),.025);
  float pd=smin(cone(a,vec3(.19,-.14,.34),vec3(.24,-.16,.50),.038,.040),ell(a-vec3(.20,-.25+.05*sin(J(3)*8.),.54),vec3(.046,.075,.045)),.03); d=smin(d,pd,.02);
  seen=p; told=legs(a,p.x,d+.028); d=smin(d,told.x,.028);
  vec2 r=vec2(d*.8,1.); vec3 c=a-vec3(.078,-.19,.38); c.xy=mul(c.xy,.08); r=U(r,vec2(ell(c,vec3(.074,.15,.075)),3.)); r=U(r,vec2(cone(a,vec3(.06,-.32,.42),vec3(.028,-.37,.43),.018,.003),4.));
  r=U(r,vec2(length(a-vec3(.118,.075,.335))-.112,2.)); r=U(r,vec2(length(a-vec3(.292,.105,.255))-.058,2.)); r=U(r,vec2(length(a-vec3(.300,.19,.03))-.036,2.)); return r; }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 a=vec3(abs(p.x),p.yz);
  if(m<1.5){ float v=vn(p*23.)*.6+vn(p*61.)*.4,e=(v-.5)*.10; s.c=mix(vec3(.030,.027,.029),vec3(.105,.092,.088),v); vec3 w=vec3(.74,.69,.61)*mix(.7,1.,v),o=vec3(.62,.24,.085)*mix(.7,1.1,v); vec2 lg=legs(a,p.x,1e3);
    if(isLeg(p,lg.x)){ float u=lg.y; s.c=mix(s.c,vec3(.17,.145,.125),.5*ss(1.9,2.3,u)); s.c=mix(s.c,w,.85*max(ss(.10,.05,abs(u-.98+e)),max(ss(.09,.04,abs(u-1.97+e)),ss(.07,.03,abs(u-2.55+e))))); }
    else { s.c=mix(s.c,w,.85*ss(.155,.185,p.y+e*.5)*ss(.34,.28,a.x)*ss(.16,.22,p.z)*ss(.30,.25,p.y)); s.c=mix(s.c,w,.8*ss(-.02,-.09,p.y+e)*ss(.14,.18,a.x)*ss(.2,.3,p.z));
      vec2 q=p.xz-vec2(0,-.66); float back=ss(.1,.2,p.y); s.c=mix(s.c,o,back*ss(.03,-.02,length(q*vec2(1.,.72))-.085+e)); s.c=mix(s.c,w,back*ss(.03,-.01,length((a.xz-vec2(.15,-.84))*vec2(1.,.7))-.042+e)); s.c=mix(s.c,w,.85*ss(.035,.0,abs(length((p-vec3(0,.0,-.58))*vec3(1.,.8,.86))-.395)+e)*ss(.0,.12,p.y)*ss(-.22,-.3,p.z)*ss(-.56,-.42,p.z)); }
    s.rough=.7; s.fuzz=.25; s.coat=.35; }
  else if(m<2.5){ s.c=vec3(.006,.005,.006); s.rough=.05; s.coat=1.; if(a.x<.24&&p.z>.26){ vec2 k=a.xy-vec2(.118,.075); float x=p.x<0.?-1.:1.; s.glow=vec3(1.5)*ss(.022,.008,length(vec2(k.x*x+.034,k.y-.042)*vec2(1.,1.25)))+mix(vec3(.03,.05,.045),vec3(.085,.045,.02),ss(-.05,.06,k.y))*ss(.104,.085,length(k))*ss(.045,.08,length(k)); } }
  else if(m<3.5){ float g=dot(n,vec3(0,.3,1.)); s.metal=1.; s.c=mix(vec3(.05,.16,.30),vec3(.07,.46,.27),ss(.4,1.05,g+.15*sin(p.y*16.))); s.rough=.34; n=normalize(n+(vec3(vn(p*90.),vn(p*90.+7.),vn(p*90.+13.))-.5)*.16); }
  else { s.c=vec3(.03,.01,.01); s.rough=.12; s.coat=1.; } }` };
