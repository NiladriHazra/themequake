// the sculpting kit. a model is a shape written as a distance, plus what each part is made of. this lights it like a studio shot
import { HEAD, program } from "./gl.js";

const KIT = `
uniform vec4 u_rect; uniform vec3 u_at,u_m0,u_m1,u_m2,u_rim,u_bg; uniform float u_k,u_j[16],u_mode,u_R,u_alpha,u_floor;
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
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
  return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+1.),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08; }
`;
const LIGHT = `
// a big soft box up on the left, a strip on the right, a low fill
float pane(vec3 r,vec3 b,vec2 s,float w){ vec3 t=normalize(cross(vec3(0,1,0),b)),v=cross(b,t); float d=dot(r,b); vec2 q=vec2(dot(r,t),dot(r,v))/max(d,.05); q=abs(q)-s; return (1.-ss(-w,w,q.x))*(1.-ss(-w,w,q.y))*ss(0.,.2,d); }
vec3 studio(vec3 r,float k){ float w=.03+k*1.1,f=1./(1.+k*2.4); vec3 c=mix(vec3(.10,.10,.115),vec3(.62,.65,.7),ss(-.9,.9,r.y+.15*r.z));
  c+=vec3(1.,.97,.92)*3.6*f*pane(r,normalize(vec3(-.55,.75,.62)),vec2(.62,.42),w); c+=vec3(.86,.93,1.)*2.6*f*pane(r,normalize(vec3(.93,.18,.18)),vec2(.16,.9),w); c+=vec3(1.)*.9*f*pane(r,normalize(vec3(-.9,-.05,-.35)),vec2(.14,.8),w);
  return c+u_rim*ss(.2,-.8,r.z)*.7; }
float shade(vec3 p,vec3 l){ float s=1.,t=.03; for(int i=0;i<18;i++){ float h=map(p+l*t).x; s=min(s,.5+.5*h/(.13*t)); t+=clamp(h,.025,.16); if(s<0.||t>2.) break; } s=max(s,0.); return s*s*(3.-2.*s); }
float near(vec3 p,vec3 n){ float o=0.,k=1.; for(int i=1;i<5;i++){ float h=.055*float(i); o+=(h-map(p+n*h).x)*k; k*=.72; } return sat(1.-2.1*o); }
vec3 slope(vec3 p,float e){ vec2 k=vec2(1,-1)*e; return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x); }
vec3 lit(vec3 p,vec3 n,vec3 rd,mat3 M,Skin s){
  vec3 L=normalize(vec3(-.5,.72,.62)),wn=M*n,v=-(M*rd),r=reflect(-v,wn); float nv=max(dot(wn,v),0.),sh=shade(p+n*.012,L*M),ao=near(p,n);
  float nl=dot(wn,L),wrap=mix(.12,.42,s.fuzz),df=max((nl+wrap)/(1.+wrap),0.)*mix(sh,1.,.2);
  vec3 F0=mix(vec3(.04),s.c,s.metal),F=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
  vec3 sky=mix(vec3(.36,.33,.33),vec3(.74,.79,.88),wn.y*.5+.5);
  vec3 dif=s.c*(1.-s.metal)*(vec3(1.,.965,.91)*df*1.18+sky*ao*.74+s.c*.12*ss(.2,-.6,nl)*ao);
  vec3 c=dif+studio(r,s.rough)*F*mix(ao,1.,.25)*mix(.35+.65*sh,1.,.5);
  if(s.coat>0.){ float f=.04+.96*pow(1.-nv,5.); c=mix(c,studio(r,.03)*mix(ao,1.,.4),f*s.coat); }
  c+=mix(s.c,vec3(1.),.45)*s.fuzz*pow(1.-nv,2.6)*(.35+.65*sat(wn.y+.4))*ao*.75;
  c+=u_rim*pow(1.-nv,2.2)*1.1*ao; return c+s.glow; }
void main(){ vec2 q=toU(v_px); const float E=5.; vec3 ro=vec3(0,0,E); mat3 M=mat3(u_m0,u_m1,u_m2); float px=2./u_size.y/u_px/u_k;
  if(u_mode>.5){ // what falls on the paper, or on the table under it
    vec3 L=normalize(u_floor>.5?vec3(-.42,1.,.25):vec3(-.34,.62,.8)); vec3 g;
    if(u_floor>.5){ vec3 rd=normalize(vec3(q,-E)); float fy=u_at.y-u_k*u_floor; float y=q.y-fy; g=vec3(q.x,fy,-(y)*3.2+u_at.z); if(abs(y)>1.) discard; }
    else g=vec3(q,0.);
    vec3 a=(g-u_at)/u_k*M,l=L*M; float s=1.,t=.02,far=length(a)+u_R; for(int i=0;i<26;i++){ float h=map(a+l*t).x; s=min(s,.5+.5*h/(.02+.2*t)); t+=clamp(h,.035,.3); if(s<.01||t>far) break; } s=max(s,0.);
    float k=1.-s*s*(3.-2.*s); if(u_floor>.5){ float c=1.-ss(0.,.34,map(a+vec3(0,.02,0)*M).x); k=max(k*.72,c*.95)*exp(-dot(a.xz,a.xz)*.35); } o=vec4(0.,0.,0.,k*(u_floor>.5?.42:.36)*u_alpha); return; }
  vec3 O=(ro-u_at)/u_k*M,D=normalize(vec3(q,-E))*M; float b=dot(O,D),h=b*b-dot(O,O)+u_R*u_R; if(h<0.) discard; h=sqrt(h);
  float d=max(-b-h,0.),far=-b+h,best=1e3,bd=d; vec2 m=vec2(1.); bool hit=false; float cw=px;
  for(int i=0;i<110;i++){ m=map(O+D*d); if(m.x<best){ best=m.x; bd=d; } if(m.x<cw*.35){ hit=true; break; } d+=m.x*.88; if(d>far) break; }
  float a=1.; if(!hit){ a=1.-ss(0.,cw*1.1,best); if(a<.01) discard; d=bd; m=map(O+D*d); }
  vec3 p=O+D*d,n=slope(p,max(cw*.9,.0011)); Skin s=Skin(vec3(.8),.5,0.,0.,0.,vec3(0)); skin(m.y,p,n,s);
  vec3 c=s.rough<0.?clear(p,n,D,M,s,q):lit(p,normalize(n),D,M,s); a*=u_alpha; o=vec4(max(c,0.)*a,a); }`;
// see-through things look at whatever is behind them. on the page that is the page
const CLEAR = `
vec3 behind(vec2 q,vec3 r){ if(u_bg.x<0.) return next(toP(q)); return u_bg*(.8+.35*ss(-1.,1.,q.y))+vec3(1.)*.5*ss(.3,.95,r.y); }
vec3 clear(vec3 p,vec3 n,vec3 rd,mat3 M,Skin s,vec2 q){ vec3 wn=M*n,v=-(M*rd),r=reflect(-v,wn); float nv=max(dot(wn,v),0.),f=.04+.96*pow(1.-nv,4.5);
  vec3 i=refract(rd,n,1./1.36),e=p+i*.05; float t=.05; for(int k=0;k<24;k++){ float h=-map(p+i*t).x; if(h<.003) break; t+=h; } e=p+i*t; vec3 en=-slope(e,.002);
  vec3 c; for(int k=0;k<3;k++){ float x=float(k)-1.; vec3 u=refract(i,en,1.36+x*.05); if(dot(u,u)<.01) u=reflect(i,en); vec3 w=M*u; vec2 at=(M*e*u_k+u_at).xy+w.xy/max(-w.z,.35)*(.5+x*.03); c[k]=behind(at,w)[k]; }
  c*=mix(vec3(1),s.c,sat(t*.8)); float edge=pow(1.-nv,2.); c=mix(c,c*.35,edge*.55); c+=studio(r,.02)*f+pow(max(dot(M*en,normalize(vec3(.4,-.7,.4))),0.),6.)*vec3(.5,.55,.6)+s.glow; return c; }
`;
const V = `layout(location=0) in vec2 a_pos; uniform vec4 u_rect; out vec2 v_px;
void main(){ vec2 k=a_pos*.5+.5; v_px=mix(u_rect.xy,u_rect.zw,min(k,1.)); gl_Position=vec4((v_px/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;

/** Turns a model into something that draws itself. `put` says where: at (page pixels), height off the page, size (pixels), turn (yaw, pitch, roll) and joints. */
export function sculpt(gl, model) {
  const [front, back] = LIGHT.split("void main(){");
  const ink = program(gl, HEAD + V, `${HEAD}in vec2 v_px; out vec4 o;${KIT}${model.shape}${front}${CLEAR}void main(){${back}`);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const R = model.R || 1.3;
  const joints = new Float32Array(16);
  return (base, { x, y, z = 0.3, size, yaw = 0, pitch = 0, roll = 0, j = [], alpha = 1, rim = [0, 0, 0], bg = [-1, 0, 0], shadow = 1, floor = 0, only } = {}) => {
    const [w, h] = base.u_size;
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
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(vao);
    const draw = (mode, rect) => {
      if (rect[2] < 0 || rect[3] < 0 || rect[0] > w || rect[1] > h) return;
      ink({ ...base, u_rect: rect, u_at: at, u_k: k, u_m0: m[0], u_m1: m[1], u_m2: m[2], u_j: joints, u_rim: rim, u_bg: bg, u_R: R, u_mode: mode, u_alpha: mode ? alpha * shadow : alpha, u_floor: floor });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const lift = z * h * 0.5;
    if (shadow && only !== "ink") draw(1, floor ? [x - r * 1.6, y - r, x + r * 1.6, y + r * 1.7] : [x - r * 1.3 - 0, y - r * 1.3, x + r * 1.3 + lift * 0.8, y + r * 1.3 + lift * 1.1]);
    if (only !== "shadow") draw(0, [ex - r, ey - r, ex + r, ey + r]);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  };
}
