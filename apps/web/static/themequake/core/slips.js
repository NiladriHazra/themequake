// lifting things off the page. text comes off as ink, letter by letter, with nothing around it. pictures come off whole
import { HEAD, PROJ, program } from "./gl.js";

// the blow runs out from where it lands as a ridge in the page, and the other page is what it leaves behind
export const RIDGE = `uniform float u_w,u_hard; uniform vec2 u_hit;
float front(vec2 p){ return u_w-length(p-u_hit)/length(u_size); }
vec3 ridge(vec3 c,vec2 p,float e){ float x=e*length(u_size)/u_size.y*17.,k=exp(-x*x),s=x*k*2.,f=u_hard*(1.-ss(.55,1.15,u_w)),face=dot(normalize(p-u_hit+1e-3),vec2(-.49,-.87)); c*=1.-f*(.34*ss(0.,1.,-s)*(.6+.4*face)+.20*ss(0.,.9,s)*(.5-.5*face)); return c+(vec3(.10)+.12*c)*f*ss(.2,1.,s)*(.5+.5*face)+.16*f*exp(-x*x*9.); }
`;

export const PAD = 2;
/** Numbers for one box in `hole` and in `slip`. */
export const HOLE = [4, 1, 2, 3, 3];
export const SLIP = [4, 4, 4, 2, 3, 3];

// how much of a pixel is ink, and what the ink is without the surface it was mixed with
const INK = `float ink(vec3 c,vec3 g){ vec3 d=abs(c-g); return ss(.02,.3,max(d.r,max(d.g,d.b))); }
vec3 pure(vec3 c,vec3 g,float a){ return clamp(g+(c-g)/max(a,.35),0.,1.); }
`;

export const slips = (gl) => ({
  // what is left behind: the same surface, with nothing on it. u_which 0 is the old page, 1 the new one, -1 asks the wave
  hole: program(gl, `${HEAD}${PROJ}
layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_box; layout(location=2) in float a_out; layout(location=3) in vec2 a_kind; layout(location=4) in vec3 a_g0; layout(location=5) in vec3 a_g1;
out vec2 v_p; flat out vec4 v_b; flat out vec3 v_k,v_g0,v_g1;
void main(){ v_b=vec4(a_box.xy,a_box.zw+${PAD}.); v_p=a_box.xy+a_c*v_b.zw; v_k=vec3(a_out,a_kind); v_g0=a_g0; v_g1=a_g1; place(vec3(v_p,0.)); }`,
  `${HEAD}${INK}in vec2 v_p; flat in vec4 v_b; flat in vec3 v_k,v_g0,v_g1; out vec4 o; uniform float u_which; ${RIDGE}
void main(){ if(v_k.x<=0.) discard; float w=u_which>=0.?u_which:ss(-.0012,.0012,front(v_p));
  if(v_k.y>.5){ float a=mix(ink(was(v_p),v_g0),ink(next(v_p),v_g1),w); a=ss(0.,.12,a)*v_k.x; o=vec4(ridge(mix(v_g0,v_g1,w),v_p,front(v_p))*a,a); return; }
  vec2 a=v_b.xy-v_b.zw-1.,b=v_b.xy+v_b.zw+1.; vec3 c=w<.5?was(vec2(a.x,v_p.y)):next(vec2(a.x,v_p.y)),d=w<.5?was(vec2(b.x,v_p.y)):next(vec2(b.x,v_p.y)); o=vec4(ridge(mix(c,d,(v_p.x-a.x)/(b.x-a.x)),v_p,front(v_p))*v_k.x,v_k.x); }`),
  // a_at: where it is now, how high, how far it has turned. a_how: scale, how much of the new page, shadow, light
  slip: program(gl, `${HEAD}${PROJ}
layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_box; layout(location=2) in vec4 a_at; layout(location=3) in vec4 a_how; layout(location=4) in vec2 a_kind; layout(location=5) in vec3 a_g0; layout(location=6) in vec3 a_g1;
out vec2 v_p,v_l; flat out vec2 v_h,v_kind; flat out vec3 v_g0,v_g1; out vec4 v_how; uniform float u_cast;
void main(){ float more=a_kind.x>.5?0.:u_cast*16.*u_unit; vec2 l=a_c*(a_box.zw+${PAD}.+more); v_l=l; v_h=a_box.zw; v_p=a_box.xy+l; v_how=a_how; v_kind=a_kind; v_g0=a_g0; v_g1=a_g1;
  vec3 p=vec3(a_at.xy+rot(-a_at.w)*(l*a_how.x),a_at.z); if(u_cast>.5) p=vec3(p.xy+vec2(.22,.5)*a_at.z+vec2(1.,3.)*u_unit,0.); place(p); }`,
  `${HEAD}${INK}in vec2 v_p,v_l; flat in vec2 v_h,v_kind; flat in vec3 v_g0,v_g1; in vec4 v_how; out vec4 o; uniform float u_cast;
void main(){ float w=v_how.y; vec2 uv=v_p/u_size; float soft=u_cast*1.6;
  if(v_kind.x>.5){ vec3 a=texture(u_old,uv,soft).rgb,b=texture(u_new,uv,soft).rgb; float ka=ink(a,v_g0),kb=ink(b,v_g1); float k=mix(ka,kb,w);
    if(u_cast>.5){ o=vec4(0.,0.,0.,k*.22*v_how.z); return; } o=vec4(mix(pure(a,v_g0,ka)*ka,pure(b,v_g1,kb)*kb,w)*v_how.w,k); return; }
  float r=min(v_kind.y,min(v_h.x,v_h.y)); vec2 q=abs(v_l)-v_h+r; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;
  if(u_cast>.5){ o=vec4(0.,0.,0.,.34*v_how.z*ss(14.*u_unit,-10.*u_unit,d)); return; }
  float a=ss(.6,-.6,d); vec3 c=mix(texture(u_old,uv).rgb,texture(u_new,uv).rgb,w); c=mix(c,vec3(1.),.25*v_how.z*ss(-1.8,-.3,d)); o=vec4(c*a*v_how.w,a); }`),
});

/** The numbers that never change for a box, in the order the shaders want them. */
export const nature = (b, night) => [b.ink ? 1 : 0, b.round || 0, ...(night ? b.light : b.dark), ...(night ? b.dark : b.light)];
