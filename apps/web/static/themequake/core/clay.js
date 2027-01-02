// the sculpting kit. a model is a shape written as a distance, plus what each part is made of. this lights it like a studio shot
import { HEAD, program, shared, target } from "./gl.js";

const KIT = `
uniform vec4 u_rect,u_fine; uniform sampler2D u_rough; uniform vec3 u_at,u_m0,u_m1,u_m2,u_rim,u_bg; uniform float u_k,u_j[32],u_R,u_alpha,u_floor;
// nothing, in a way no compiler can see through: it keeps loops as loops. unrolled, every turn is another copy of the whole model to get ready
#define NIL min(0,int(u_R))
struct Skin{ vec3 c; float rough,metal,fuzz,coat; vec3 glow; };
float J(int i){ return u_j[i]; }
float ell(vec3 p,vec3 r){ float a=length(p/r),b=length(p/(r*r)); return a<1e-4?-min(r.x,min(r.y,r.z)):a*(a-1.)/b; }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,d=b-a; return length(q-d*sat(dot(q,d)/dot(d,d)))-r; }
float cone(vec3 p,vec3 a,vec3 b,float r,float s){ vec3 q=p-a,d=b-a; float h=sat(dot(q,d)/dot(d,d)); return (length(q-d*h)-mix(r,s,h))*.92; }
float box3(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float ring(vec3 p,float R,float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float rod(vec3 p,float r,float h){ vec2 q=vec2(length(p.xz)-r,abs(p.y)-h); return length(max(q,0.))+min(max(q.x,q.y),0.); }
vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }
vec2 mul(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
// all eight corners at once
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 x=fract((i.x+vec4(0,1,0,1))*.3183099+.1)*17.,y=fract((i.y+vec4(0,0,1,1))*.3183099+.1)*17.; vec2 z=fract((i.z+vec2(0,1))*.3183099+.1)*17.;
  vec4 a=fract(x*y*z.x*(x+y+z.x)),b=fract(x*y*z.y*(x+y+z.y)),m=mix(vec4(a.xz,b.xz),vec4(a.yw,b.yw),f.x); return mix(mix(m.x,m.y,f.y),mix(m.z,m.w,f.y),f.z); }
float fbm(vec3 p){ float s=0.; for(int i=NIL;i<4;i++) s+=vn(i<1?p:i<2?p*2.03+7.:i<3?p*4.1+3.:p*8.3)*(i<1?.5:i<2?.27:i<3?.15:.08); return s; }
`;
const BALD = `\n#define BALD\nconst float u_hair=0.; vec4 hair(float m,vec3 p){ return vec4(0); }\n`;
const OUTER = `vec2 skirt(vec3 p){ vec2 m=map(p); if(u_hair>0.&&m.x<.22) m.x-=hair(m.y,p).w; return m; }\n`;
const LIGHT = `
// a big soft box up on the left, a strip on the right, a low fill
float pane(vec3 r,vec3 b,vec2 s,float w){ vec3 t=normalize(cross(vec3(0,1,0),b)),v=cross(b,t); float d=dot(r,b); vec2 q=vec2(dot(r,t),dot(r,v))/max(d,.05); q=abs(q)-s; return (1.-ss(-w,w,q.x))*(1.-ss(-w,w,q.y))*ss(0.,.2,d); }
vec3 studio(vec3 r,float k){ float w=.03+k*1.1,f=1./(1.+k*2.4); vec3 c=mix(vec3(.10,.10,.115),vec3(.62,.65,.7),ss(-.9,.9,r.y+.15*r.z));
  c+=vec3(1.,.97,.92)*3.6*f*pane(r,normalize(vec3(-.55,.75,.62)),vec2(.62,.42),w); c+=vec3(.86,.93,1.)*2.6*f*pane(r,normalize(vec3(.93,.18,.18)),vec2(.16,.9),w); c+=vec3(1.)*.9*f*pane(r,normalize(vec3(-.9,-.05,-.35)),vec2(.14,.8),w);
  return c+u_rim*ss(.2,-.8,r.z)*.7; }
vec3 slope(vec3 p,float e){ vec3 n=vec3(0); for(int i=NIL;i<4;i++){ vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=k*map(p+k*e*1.7321).x; } return normalize(n); }
vec3 lit(vec3 n,vec3 rd,mat3 M,Skin s,float sh,float ao){
  vec3 L=normalize(vec3(-.5,.72,.62)),wn=M*n,v=-(M*rd),r=reflect(-v,wn); float nv=max(dot(wn,v),0.);
  float nl=dot(wn,L),wrap=mix(.12,.42,s.fuzz),df=max((nl+wrap)/(1.+wrap),0.)*mix(sh,1.,.2);
  vec3 F0=mix(vec3(.04),s.c,s.metal),F=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
  vec3 sky=mix(vec3(.36,.33,.33),vec3(.74,.79,.88),wn.y*.5+.5);
  vec3 dif=s.c*(1.-s.metal)*(vec3(1.,.965,.91)*df*1.18+sky*ao*.74+s.c*.12*ss(.2,-.6,nl)*ao);
  vec3 c=dif+studio(r,s.rough)*F*mix(ao,1.,.25)*mix(.35+.65*sh,1.,.5);
  if(s.coat>0.){ float f=.04+.96*pow(1.-nv,5.); c=mix(c,studio(r,.03)*mix(ao,1.,.4),f*s.coat); }
  c+=mix(s.c,vec3(1.),.45)*s.fuzz*pow(1.-nv,2.6)*(.35+.65*sat(wn.y+.4))*ao*.75;
  c+=u_rim*pow(1.-nv,2.2)*1.1*ao; return c+s.glow; }

#ifndef BALD
// real hair. every strand is rooted in the skin, stands up a little, then lies the way it is combed. walk through it from the outside in
vec4 fluff(vec3 p,vec3 n,vec3 D,mat3 M,float m,float cw,vec4 hr,Skin s,float sh,float ao){ float len=hr.w; vec3 comb=normalize(hr.xyz-n*dot(hr.xyz,n)+1e-4);
  vec3 L=normalize(vec3(-.5,.72,.62)),l=L*M,V=-D; vec3 wn=M*n; float nl=dot(n,l),wrap=sat((nl+.35)/1.35)*mix(sh,1.,.22),back=pow(sat(dot(D,l)*.5+.5),3.);
  vec3 sky=mix(vec3(.30,.27,.27),vec3(.72,.78,.88),wn.y*.5+.5),sum=vec3(0); float a=0.,nv=max(dot(n,V),.16),st=len*.085/nv; st=min(st,len*.3); vec3 q=p+D*st*.6*hash(p*913.); float F=u_hair;
  for(int i=NIL;i<22;i++){ vec2 mm=map(q); if(mm.y>m+.5&&mm.x<cw){ break; } float h=mm.x/len; if(h>1.15+(i<4?cw/len*1.5:0.)) break; float hh=sat(h);
    vec3 root=q-n*hh*len*.55-comb*hh*(.6+hh)*len*1.25; float cl=vn(root*F*.23),c2=vn(root*F*.23+31.); root+=(cl-.5)*hh*hh*len*.9*cross(n,comb)+(c2-.5)*hh*len*.5*comb;
    vec3 r2=root*F; r2-=comb*dot(r2,comb)*.72; float k=vn(r2)*.62+vn(r2*2.1+5.)*.38; float tip=.12+.60*hh+.10*(cl-.5); float den=ss(tip,tip+.2,k)*.7; if(h<=.02) den=1.;
    if(den>.003){ vec3 tt=normalize(n*(.55-.35*hh)+comb+cross(n,comb)*(k-.5)*1.3+(cl-.5)*.5*n); vec3 hv=normalize(l+V); float th=dot(tt,hv),tl=dot(tt,l); float sp=pow(max(1.-th*th,0.),42.)*sat(nl+.35)*sh,s2=pow(max(1.-pow(th+.16,2.),0.),14.)*sat(nl+.4)*mix(sh,1.,.2);
      float deep=mix(mix(.94,.42,ss(.02,.075,len)),1.,ss(0.,.5,hh)); vec3 co=s.c*mix(1.-.22*ss(.0,.05,len),1.12,k)*mix(.9,1.08,cl); vec3 x=co*(vec3(1.,.96,.9)*wrap*1.22*mix(.75,1.,sqrt(max(1.-tl*tl,0.)))+sky*ao*.66)*deep+vec3(1.,.97,.92)*sp*.16*s.coat*deep+co*s2*.26*deep; x+=(mix(co,vec3(1.),.35)*back*.22+u_rim*.9)*pow(1.-sat(dot(n,V)),2.)*hh*ao; sum+=(1.-a)*den*x; a+=(1.-a)*den; }
    if(a>.97||h<=.02) break; q+=D*st*(.85+.3*hash(q*517.)); }
  return vec4(sum,a); }
#endif
void main(){ vec2 q=toU(v_px); const float E=5.; vec3 ro=vec3(0,0,E); mat3 M=mat3(u_m0,u_m1,u_m2); float px=2./u_size.y/u_px/u_k;
#if PASS==1
  { // what falls on the paper, or on the table under it
    vec3 L=normalize(u_floor>.5?vec3(-.42,1.,.25):vec3(-.34,.62,.8)); vec3 g;
    if(u_floor>.5){ vec3 rd=normalize(vec3(q,-E)); float fy=u_at.y-u_k*u_floor; float y=q.y-fy; g=vec3(q.x,fy,-(y)*3.2+u_at.z); if(abs(y)>1.) discard; }
    else g=vec3(q,0.);
    vec3 a=(g-u_at)/u_k*M,l=L*M; float s=1.,t=.02,far=length(a)+u_R; for(int i=NIL;i<26;i++){ float h=map(a+l*t).x; s=min(s,.5+.5*h/(.02+.2*t)); t+=clamp(h,.035,.3); if(s<.01||t>far) break; } s=max(s,0.);
    float k=1.-s*s*(3.-2.*s); if(u_floor>.5){ float c=1.-ss(0.,.34,map(a+vec3(0,.02,0)*M).x); k=max(k*.72,c*.95)*exp(-dot(a.xz,a.xz)*.35); } o=vec4(0.,0.,0.,k*(u_floor>.5?.42:.36)*u_alpha); }
#else
  vec3 O=(ro-u_at)/u_k*M,D=normalize(vec3(q,-E))*M; float b=dot(O,D),h=b*b-dot(O,O)+u_R*u_R,cw=px;
  // the first go is a rough one: thick rays that only find out where to start looking, and where there is nothing at all
#if PASS==2
  { float R=cw*1.1,H=(u_R+R)*(u_R+R)-u_R*u_R+h; if(H<0.) discard; H=sqrt(H); float d=max(-b-H,0.),f=-b+H; for(int i=NIL;i<60;i++){ float x=skirt(O+D*d).x; if(x<R){ o=vec4(max(d-R*.3,.01),0.,0.,1.); return; } d+=x*.8; if(d>f) discard; } o=vec4(d,0.,0.,1.); return; }
#else
  float from=texelFetch(u_rough,ivec2(clamp((v_px-u_fine.xy)*u_fine.zw,vec2(0.),vec2(159.))),0).r; if(from<=0.||h<0.) discard; h=sqrt(h);
  float d=max(-b-h,from),far=-b+h,best=1e3,bd=d; vec2 m=vec2(1.); bool hit=false,end=false;
  // when nothing was hit it goes back once to where it came nearest. every place that asks for the shape is a whole copy of it, so there are as few as can be
  for(int i=NIL;i<91;i++){ m=skirt(O+D*d); if(end) break; if(m.x<best){ best=m.x; bd=d; } if(m.x<cw*.35){ hit=true; break; } d+=m.x*.88; if(d>far||i==89){ end=true; d=bd; if(best>cw*1.1) break; } }
  float a=1.; if(!hit){ a=1.-ss(0.,cw*1.1,best); if(a<.01) discard; }
  a*=u_alpha; vec4 f=vec4(0); vec3 c=vec3(0);
  // the hair first, then the skin where the hair lets it through. both go through the same lines. what has no hair is spared all of it:
  // it would never run, but the graphics card has to get it ready all the same
#ifdef BALD
  { vec3 p=O+D*d; const vec4 hr=vec4(0); const bool fur=false;
#else
  for(int go=NIL;go<2;go++){ vec3 p=O+D*d; vec4 hr=hair(m.y,p); bool fur=go==0&&hr.w>.004; if(go==0&&!fur) continue;
#endif
    // which way it faces, then how deep it lies, then the soft shadow, for which hair can do with half the steps. one after the other in one loop: the shape stands in it only once
    Skin s=Skin(vec3(.8),.5,0.,0.,0.,vec3(0)); vec3 n=vec3(0),N=n,l=normalize(vec3(-.5,.72,.62))*M,at; float e1=fur?max(cw,.004):max(cw*.9,.0011),ao=0.,w=1.,sh=1.,t=fur?.05:.03;
    for(int i=NIL;i<26;i++){ vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); float r=.055*float(i-3);
      at=i<4?p+k*e1*1.7321:i<8?(fur?p-N*hr.w*.5:p)+N*r:p+N*(fur?.02:.012)+l*t; float h=map(at).x;
      if(i<4){ n+=k*h; if(i==3){ n=normalize(n); skin(m.y,p,n,s); N=fur?n:normalize(n); } }
      else if(i<8){ ao+=(r-h)*w; w*=.72; }
      else{ sh=min(sh,.5+.5*h/(.13*t)); t+=clamp(h,fur?.05:.025,fur?.3:.16); if(sh<0.||t>(fur?1.4:2.)||(fur&&i==16)) break; } }
    ao=sat(1.-2.1*ao); sh=max(sh,0.); sh=sh*sh*(3.-2.*sh);
#ifdef BALD
    c=CLEARLY lit(N,D,M,s,sh,ao); }
#else
    if(!fur){ if(f.a>0.&&hr.w>.004) s.c*=.3; c=CLEARLY lit(N,D,M,s,sh,ao); break; }
    f=fluff(p,N,D,M,m.y,cw,hr,s,sh,ao); if(f.a>.8) f/=f.a; f.a=max(f.a,1e-5); float e=d; vec2 k=vec2(1e3,0.); if(f.a<.97) for(int i=NIL;i<34;i++){ k=map(O+D*e); if(k.x<cw*.5||e>far) break; e+=k.x*.9; }
    if(k.x>=cw*.6){ o=vec4(max(f.rgb,0.),f.a)*a; return; } d=e; m=k; }
#endif
  o=vec4(max(f.rgb+c*(1.-f.a),0.),1.)*a;
#endif
#endif
}`;
// see-through things look at whatever is behind them. on the page that is the page
const CLEAR = `
vec3 behind(vec2 q,vec3 r){ if(u_bg.x<0.) return next(toP(q)); return u_bg*(.8+.35*ss(-1.,1.,q.y))+vec3(1.)*.5*ss(.3,.95,r.y); }
vec3 clear(vec3 p,vec3 n,vec3 rd,mat3 M,Skin s,vec2 q){ vec3 wn=M*n,v=-(M*rd),r=reflect(-v,wn); float nv=max(dot(wn,v),0.),f=.04+.96*pow(1.-nv,4.5);
  vec3 i=refract(rd,n,1./1.36),e=p+i*.05; float t=.05; for(int k=NIL;k<24;k++){ float h=-map(p+i*t).x; if(h<.003) break; t+=h; } e=p+i*t; vec3 en=-slope(e,.002);
  vec3 c; for(int k=0;k<3;k++){ float x=float(k)-1.; vec3 u=refract(i,en,1.36+x*.05); if(dot(u,u)<.01) u=reflect(i,en); vec3 w=M*u; vec2 at=(M*e*u_k+u_at).xy+w.xy/max(-w.z,.35)*(.5+x*.03); c[k]=behind(at,w)[k]; }
  c*=mix(vec3(1),s.c,sat(t*.8)); float edge=pow(1.-nv,2.); c=mix(c,c*.35,edge*.55); c+=studio(r,.02)*f+pow(max(dot(M*en,normalize(vec3(.4,-.7,.4))),0.),6.)*vec3(.5,.55,.6)+s.glow; return c; }
`;
const V = `layout(location=0) in vec2 a_pos; uniform vec4 u_rect; uniform float u_fill; out vec2 v_px;
void main(){ vec2 k=a_pos*.5+.5; v_px=mix(u_rect.xy,u_rect.zw,min(k,1.)); gl_Position=vec4(u_fill>.5?a_pos*vec2(1.,-1.):(v_px/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;

// puts a smaller picture back on the page. a little sharpening where it was stretched, and never past what is next to it
const LAY = `${HEAD}uniform sampler2D u_a; uniform vec4 u_rect; uniform vec2 u_used,u_step; uniform float u_crisp; in vec2 v_px; out vec4 o;
void main(){ vec2 k=(v_px-u_rect.xy)/(u_rect.zw-u_rect.xy); k.y=1.-k.y; vec2 a=.5*u_step,b=u_used-a,uv=clamp(k*u_used,a,b); vec4 c=texture(u_a,uv); if(u_crisp>0.){ vec4 e=texture(u_a,clamp(uv+vec2(u_step.x,0.),a,b)),f=texture(u_a,clamp(uv-vec2(u_step.x,0.),a,b)),g=texture(u_a,clamp(uv+vec2(0.,u_step.y),a,b)),h=texture(u_a,clamp(uv-vec2(0.,u_step.y),a,b)); c=clamp(c+(c*4.-e-f-g-h)*u_crisp,min(c,min(min(e,f),min(g,h))),max(c,max(max(e,f),max(g,h)))); } o=c; }`;

/** How many points a model may be worked out in. It comes down by itself on a slow machine and goes back up when there is room. */
export const fine = { most: 1.5e6, now: 0.8e6, least: 0.2e6 };
/** Tell it how long the last frame took, in seconds. */
export function pace(dt) {
  if (dt > 0.0195) fine.now = Math.max(fine.least, fine.now * (dt > 0.03 ? 0.72 : 0.88));
  else fine.now = Math.min(fine.most, fine.now * 1.004);
}

// lays a picture down as it moved while the shutter was open: u_go is where it was, u_turn undoes how far it had turned
const SWEEP = `${HEAD}uniform sampler2D u_a; uniform vec4 u_ink,u_turn; uniform vec2 u_used,u_step,u_mid,u_go; uniform float u_n; in vec2 v_px; out vec4 o;
void main(){ float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec4 c=vec4(0.); vec2 b=u_used-.5*u_step;
  for(float i=0.;i<u_n;i++){ float s=(i+j)/u_n; mat2 T=mat2(mix(1.,u_turn.x,s),u_turn.y*s,u_turn.z*s,mix(1.,u_turn.w,s)); vec2 q=u_mid+T*(v_px-u_mid-u_go*s),k=(q-u_ink.xy)/(u_ink.zw-u_ink.xy); if(k.x<0.||k.y<0.||k.x>1.||k.y>1.) continue; k.y=1.-k.y; c+=texture(u_a,min(k*u_used,b)); }
  o=c/u_n; }`;

const ROUGH = 160;
const rooms = new WeakMap();
function room(gl) {
  if (!rooms.has(gl)) {
    const made = {};
    gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    // something to look at while there is nothing to look at: a picture can't be read while it is being drawn
    const none = target(gl, 1, 1);
    rooms.set(gl, {
      none: none.tex,
      count: 0,
      lay: shared(() => program(gl, HEAD + V, LAY)),
      sweep: shared(() => program(gl, HEAD + V, SWEEP)),
      // grows when it has to and is shared by every model
      get(id, w, h) {
        const t = made[id];
        if (t && t.w >= w && t.h >= h) return t;
        t?.free();
        const up = (v) => Math.ceil(v / 128) * 128;
        return (made[id] = target(gl, Math.max(up(w), t?.w || 0), Math.max(up(h), t?.h || 0)));
      },
    });
  }
  return rooms.get(gl);
}

/** Turns a model into something that draws itself. `put` says where: at (page pixels), height off the page, size (pixels), turn (yaw, pitch, roll) and joints. */
export function sculpt(gl, model) {
  const [front, back] = LIGHT.split("void main(){");
  const hair = model.hair ? `const float u_hair=${model.hair.fine.toFixed(1)};${model.hair.comb}` : BALD;
  const clear = /rough=-/.test(model.shape);
  // the shadow, the rough look and the picture itself are three small shaders and not one big one: the page stands still while the graphics
  // card draws with a shader for the first time, so three short stops with pictures in between are better than a long one
  const [ink, dim, rough] = [0, 1, 2].map((pass) => program(gl, HEAD + V, `${HEAD}\n#define PASS ${pass}\nin vec2 v_px; out vec4 o;${KIT}${model.shape}${hair}${OUTER}${front}${clear ? CLEAR : ""}void main(){${back.replaceAll("CLEARLY", clear ? "s.rough<0.?clear(p,n,D,M,s,q):" : "")}`));
  const back0 = gl.getParameter(gl.FRAMEBUFFER_BINDING);
  const all = room(gl);
  gl.bindFramebuffer(gl.FRAMEBUFFER, back0);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const R = model.R || 1.3;
  const joints = new Float32Array(32);
  const own = `m${all.count++} `;
  const run = (ahead) => (base, { x, y, z = 0.3, size, yaw = 0, pitch = 0, roll = 0, j = [], alpha = 1, rim = [0, 0, 0], bg = [-1, 0, 0], shadow = 1, floor = 0, only, was, points } = {}) => {
    const later = [];
    const put0 = (f) => (ahead ? later.push(f) : f());
    const tag = ahead ? own : "";
    const [w, h] = base.u_size;
    const dpr = base.u_px;
    const k = (size * 2) / h;
    const at = [((x - w / 2) / h) * 2, ((h / 2 - y) / h) * 2, z];
    const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
    // roll, then pitch, then yaw: columns are where the model's own x, y and z point
    const m = [[cr * cy - sr * sp * sy, sr * cy + cr * sp * sy, -cp * sy], [-sr * cp, cr * cp, sp], [cr * sy + sr * sp * cy, sr * sy - cr * sp * cy, cp * cy]];
    const near = 5 / (5 - z - k);
    // the eye is over the middle of the page, so what stands higher sits further out
    const ex = w / 2 + (x - w / 2) * (5 / (5 - z)), ey = h / 2 + (y - h / 2) * (5 / (5 - z)), r = size * R * near * 1.04;
    joints.fill(0);
    joints.set(j);
    const page = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    const put = { ...base, u_at: at, u_k: k, u_m0: m[0], u_m1: m[1], u_m2: m[2], u_j: joints, u_rim: rim, u_bg: bg, u_R: R, u_floor: floor, u_bones: model.bones?.(joints) };
    const cut = (q) => [Math.max(q[0], 0), Math.max(q[1], 0), Math.min(q[2], w), Math.min(q[3], h)];
    const quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // how the picture itself goes down, on an empty place as well. there it changes nothing, but a graphics card gets a big shader ready
    // once for every way of drawing with it
    const over = () => (gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA));
    // somewhere smaller to work. the piece of page it is about fills the corner of it. dots: how many per page pixel
    const inside = (id, q, dots, go) => {
      const W = Math.max(1, Math.round((q[2] - q[0]) * dots[0])), H = Math.max(1, Math.round((q[3] - q[1]) * dots[1]));
      const t = all.get(id, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      // the same picture, with this piece of the page stretched over all of it
      go([q[0], q[1], q[2], q[3]]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, page);
      gl.viewport(0, 0, Math.round(w * dpr), Math.round(h * dpr));
      return { t, W, H };
    };
    const lay = ({ t, W, H }, q, crisp, rub) => {
      gl.enable(gl.BLEND);
      gl.blendFunc(rub ? gl.ZERO : gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      all.lay({ ...base, u_a: t.tex, u_rect: q, u_fill: 0, u_used: [W / t.w, H / t.h], u_step: [1 / t.w, 1 / t.h], u_crisp: crisp });
      quad();
    };
    // how the flat of the model moved over the page between two moments: a shift, and a turn to undo
    const sweep = (o, n) => {
      const c = [Math.cos(o.yaw), Math.sin(o.yaw), Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.roll), Math.sin(o.roll)];
      const on = 5 / (5 - o.z), g = (o.size * on) / (n.size * n.near0);
      const oex = w / 2 + (o.x - w / 2) * on, oey = h / 2 + (o.y - h / 2) * on;
      // columns on the page, y down
      const A = [(c[4] * c[0] - c[5] * c[3] * c[1]) * g, -(c[5] * c[0] + c[4] * c[3] * c[1]) * g, -c[5] * c[2] * g, -c[4] * c[2] * g];
      const B = [n.m[0][0], -n.m[0][1], n.m[1][0], -n.m[1][1]];
      const d = A[0] * A[3] - A[1] * A[2];
      if (Math.abs(d) < 0.05) return null;
      const I = [A[3] / d, -A[1] / d, -A[2] / d, A[0] / d];
      const turn = [B[0] * I[0] + B[2] * I[1], B[1] * I[0] + B[3] * I[1], B[0] * I[2] + B[2] * I[3], B[1] * I[2] + B[3] * I[3]];
      const go = [oex - n.ex, oey - n.ey];
      const far = Math.hypot(...go) + n.r * Math.hypot(turn[0] - 1, turn[1], turn[2], turn[3] - 1);
      return far < 1.5 ? null : { go, turn, far, mid: [n.ex, n.ey] };
    };
    const smear = ({ t, W, H }, q, way, rub) => {
      const f = Math.min(way.far, 400);
      gl.enable(gl.BLEND);
      gl.blendFunc(rub ? gl.ZERO : gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      all.sweep({ ...base, u_a: t.tex, u_rect: cut([q[0] - f, q[1] - f, q[2] + f, q[3] + f]), u_ink: q, u_fill: 0, u_used: [W / t.w, H / t.h], u_step: [1 / t.w, 1 / t.h], u_mid: way.mid, u_go: way.go, u_turn: way.turn, u_n: Math.round(Math.min(24, Math.max(5, way.far / 4))) });
      quad();
    };
    gl.bindVertexArray(vao);
    const lift = z * h * 0.5;
    if (shadow && only !== "ink") {
      const q = cut(floor ? [x - r * 1.6, y - r, x + r * 1.6, y + r * 1.7] : [x - r * 1.3, y - r * 1.3, x + r * 1.3 + lift * 0.8, y + r * 1.3 + lift * 1.1]);
      if (q[2] - q[0] > 1 && q[3] - q[1] > 1) {
        // a shadow is soft, so a small one will do
        const dots = Math.min(dpr, Math.sqrt(26000 / ((q[2] - q[0]) * (q[3] - q[1]))));
        const s = inside(tag + "shadow", q, [dots, dots], (rect) => (dim({ ...put, u_fill: 1, u_rect: rect, u_px: dots, u_alpha: alpha * shadow, u_fine: [0, 0, 0, 0], u_rough: all.none }), quad()));
        put0((rub) => rub || lay(s, q, 0));
      }
    }
    if (only !== "shadow") {
      const q = cut([ex - r, ey - r, ex + r, ey + r]);
      const [bw, bh] = [q[2] - q[0], q[3] - q[1]];
      if (bw > 1 && bh > 1) {
        const few = Math.min(ROUGH / Math.max(bw, bh), dpr / 4);
        const first = inside(tag + "rough", q, [few, few], (rect) => (rough({ ...put, u_fill: 1, u_rect: rect, u_px: few, u_alpha: 1, u_fine: [0, 0, 0, 0], u_rough: all.none }), quad()));
        // rough rows count from the bottom, page rows from the top
        const near1 = { u_rough: first.t.tex, u_fine: [q[0], q[3], first.W / bw, -first.H / bh], u_alpha: alpha };
        // hair is by far the dearest thing here and soft anyway: fewer points for it leave the rest of the page sharp
        const most = model.hair ? 0.55 + 0.5 * (base.scale || 1) : dpr;
        const dots = Math.min(dpr, most, Math.sqrt((points || fine.now) / (bw * bh)));
        if (!ahead && dots > dpr * 0.96) {
          over();
          ink({ ...put, ...near1, u_fill: 0, u_rect: q });
          quad();
        } else {
          const s = inside(tag + "ink", q, [dots, dots], (rect) => (over(), ink({ ...put, ...near1, u_fill: 1, u_rect: rect, u_px: dots }), quad()));
          const way = ahead && was && sweep(was, { ex, ey, near0: 5 / (5 - z), size, m, r });
          put0((rub) => (way ? smear(s, q, way, rub) : lay(s, q, 0.12, rub)));
        }
      }
    }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    // with `rub` it takes away what is under it in place of covering it
    return (rub = false) => {
      gl.bindVertexArray(vao);
      later.forEach((f) => f(rub));
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    };
  };
  const draw = run(false);
  /** Does the heavy part now, before the page is being drawn, and gives back what puts it down. `was` is where it was when the shutter opened. */
  draw.ahead = run(true);
  return draw;
}
