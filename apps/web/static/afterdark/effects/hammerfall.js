import { BOLT, blend, hex, quad, rng, sat, solid, ss } from "../core/gl.js";
import { define } from "../core/show.js";

const HIT = 0.3;

const air = `uniform vec3 u_tint; uniform vec2 u_hit,u_tip; uniform float u_k,u_bolts;
void main(){ vec2 p=toU(v_uv*u_size),tip=toU(u_tip); float A=u_size.x/u_size.y,b=0.,when=ss(.07,.2,u_t)*(1.-ss(.3,.56,u_t));
  if(when<=0.) discard;
  for(int i=0;i<12;i++){ float f=float(i); if(f>=u_bolts) break; float s=floor(u_sec*17.+f*.37)+f*13.; if(u_k<0.&&hash(s)>.42) continue;
    vec2 sky=vec2((hash(s+f)-.5)*2.6*A,1.2),m=mix(sky,tip,.45); b+=bolt(p,sky,tip,s)*(.5+.9*hash(s+2.)); b+=.4*bolt(p,m,m+vec2(hash(s+4.)-.5,-.5)*.9,s+3.); }
  b=min(b*when,3.5); vec3 c=mix(u_tint,vec3(1.),sat(b*.5))*(b*b*1.5+b*.22); o=vec4(c,0.); }`;

const back = `uniform vec3 u_tint; uniform vec2 u_hit; uniform float u_k,u_storm;
void main(){ vec2 p=v_uv*u_size; vec3 c;
  if(u_k<=0.){ float s=ss(0.,.26,u_t)*u_storm,cl=fbm(toU(p)*1.4+vec2(u_sec*.35,-u_sec*.1)); c=was(p)*(1.-s*(.25+.65*cl)); c+=u_tint*step(.7,vn(vec2(floor(u_sec*17.),2.)))*s*.3*(1.-cl); }
  else { vec2 d=p-u_hit; float r=length(d)/u_size.y,w=(r-u_k*2.6)*9.,ring=exp(-w*w)*exp(-u_k*4.);
    c=next(p-d/max(length(d),1.)*ring*34.*u_unit)*(1.-.5*exp(-u_k*4.)); c+=u_tint*ring*.55+u_tint*exp(-u_k*6.)*(.05/(r+.04)); }
  o=vec4(c,1.); }`;

const V = `
layout(location=0) in vec2 a_p; layout(location=1) in vec2 a_m; layout(location=2) in vec3 a_k; layout(location=3) in vec2 a_n;
uniform vec2 u_hit; uniform float u_k,u_force,u_spin,u_thick,u_cast; out vec2 v_p; out vec3 v_n,v_w; out vec3 v_e;
void main(){ vec2 d=a_m-u_hit; float H=u_size.y,R=length(d)/H,r1=a_k.z,r2=fract(r1*57.),r3=fract(r1*311.),r4=fract(r1*1733.);
  float q=max(u_k-.055*R-.035*r1,0.)*1.75; vec2 dir=d/max(length(d),1.); float push=q*u_force/(.42+R);
  // it opens at once and then everything is pulled down
  vec3 at=vec3(a_m+dir*(.26+.3*r2)*push*H+vec2(0.,1.5*q*q*H),(.32+.75*r3*r3+.05)*push*H*.8);
  vec3 ax=normalize(vec3(-dir.y,dir.x,(r4-.5)*1.5)+1e-3); float an=q*(1.4+5.*r2)*u_force*u_spin*(r3>.25?1.:-1.); mat3 M=spin(ax,an);
  float z=a_k.x>.5?0.:a_k.x<-.5?-u_thick:(a_k.y>0.?0.:-u_thick); vec3 l=vec3((a_p-a_m)*(1.-.004*ss(0.,.05,q)),z*ss(0.,.03,q));
  vec3 n=a_k.x>.5?vec3(0,0,1):a_k.x<-.5?vec3(0,0,-1):vec3(a_n,0.); vec3 w=at+M*l; v_n=M*n; v_p=a_p; v_w=w; v_e=vec3(a_k.x,a_k.x==0.?0.:a_k.y,q);
  if(u_cast>.5) w=vec3(w.xy+vec2(.18,.42)*w.z,0.); gl_Position=cam(w); }`;
const F = `in vec2 v_p; in vec3 v_n,v_w; in vec3 v_e; uniform vec3 u_tint; uniform float u_k,u_cast; 
vec3 sky(vec3 r){ float a=ss(.15,.4,-r.y)*(1.-ss(.55,.75,-r.y)),b=ss(.55,.7,r.x)*(1.-ss(.8,.9,r.x))*ss(-.6,.4,-r.y); return vec3(.8,.9,1.)*a*.9+vec3(1.)*b*.7; }
void main(){ if(u_cast>.5){ o=vec4(1.); return; }
  float q=v_e.z,on=ss(0.,.05,q); vec3 V=normalize(vec3(u_size*.5,u_size.y*1.5)-v_w),n=normalize(v_n); if(dot(n,V)<0.) n=-n; vec3 r=reflect(-V,n),c;
  float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);
  if(abs(v_e.x)<.5){ c=mix(vec3(.45,.75,.8),vec3(.9,1.,1.),sat(.5+.5*n.y))*(.35+.8*abs(n.y))+u_tint*.9*exp(-u_k*5.)+pow(max(r.z,0.),12.)*.8; c=mix(texture(u_old,v_p/u_size).rgb,c,on); }
  else { vec3 page=texture(u_old,v_p/u_size).rgb; float side=v_e.x>0.?1.:0.;
    c=side>.5?page*mix(1.,.5+.55*max(dot(n,V),0.),on):mix(page*.35,vec3(.16,.21,.25),.45);
    c+=(sky(r)*(.12+fr)+pow(max(dot(r,normalize(vec3(-.35,-.6,.72))),0.),60.)*1.6)*on;
    float e=v_e.y,px=1.2/u_px; float rim=1.-ss(px*.6,px*2.2,e); c+=vec3(.6,.85,.95)*(1.-ss(0.,9.*u_unit,e))*.12*on; c=mix(c,vec3(.85,.97,1.)*(.5+.6*abs(n.y)),rim*.7*on); c+=u_tint*rim*2.6*exp(-u_k*6.)*step(0.,u_k); }
  o=vec4(c,1.); }`;

// the hammer is drawn from its own shape, no model and no picture
const H = `uniform vec3 u_tint,u_at; uniform float u_k,u_back,u_a,u_turns;
float box3(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
vec2 ham(vec3 p){ float h=box3(p,vec3(.43,.255,.255),.018); h=max(h,(abs(p.y)+abs(p.z))*.7071-.292); h=max(h,(abs(p.x)+max(abs(p.y),abs(p.z)))*.7071-.445); h=max(h,-(abs(abs(p.x)-.27)-.012));
  h=min(h,max(box3(p,vec3(.42,.245,.245),.02),(abs(p.y)+abs(p.z))*.7071-.28));
  vec3 q=p+vec3(0.,.72,0.); float r=length(q.xz),g=max(r-.058-.007*sin(q.y*62.+atan(q.z,q.x)),abs(q.y)-.48)*.8;
  float cap=box3(p+vec3(0.,1.21,0.),vec3(.078,.05,.078),.03),col=max(r-.085,abs(p.y+.29)-.05),st=length(vec2(length(p.xy+vec2(0.,1.34))-.1,p.z))-.014;
  float m=min(h,min(cap,col)),s=min(g,st); return m<s?vec2(m,1.):vec2(s,2.); }
float carve(vec3 p){ // a knot cut into the face
  vec2 q=abs(p.x)>.4?p.zy:p.xy; if(abs(p.x)<.4&&abs(p.z)<.2) q=p.xz; float a=atan(q.y,q.x),r=length(q); return ss(.012,.004,abs(r-.115-.03*cos(a*3.)))+ss(.012,.004,abs(r-.115-.03*cos(a*3.+PI)))+ss(.01,.004,abs(r-.175)); }
mat3 pose(){ float sp=(1.-u_a)*u_turns*TAU+u_back*u_turns*5.; mat3 a=spin(vec3(0,0,1),.72),b=spin(vec3(1,0,0),.34),c=spin(vec3(0,1,0),-1.12+u_back*.7),d=spin(vec3(0,0,1),-sp); return a*b*c*d; }
void main(){ vec2 p=toU(gl_FragCoord.xy/u_px*vec2(1.,-1.)+vec2(0.,u_size.y)); const float E=3.; vec3 ro=vec3(0.,0.,E),rd=normalize(vec3(p,-E)); float nr=E/(E-u_at.z);
  if(length(p-u_at.xy*nr)>1.7*nr) discard; mat3 M=pose(); vec3 O=(ro-u_at)*M,D=rd*M; float d=max(length(O)-1.65,0.); vec2 m; bool hit=false;
  for(int i=0;i<70;i++){ m=ham(O+D*d); if(m.x<.0012*d){ hit=true; break; } d+=m.x*.9; if(d>7.) break; } if(!hit) discard;
  vec3 q=O+D*d; vec2 e=vec2(.0012,0.); vec3 g=normalize(vec3(ham(q+e.xyy).x-ham(q-e.xyy).x,ham(q+e.yxy).x-ham(q-e.yxy).x,ham(q+e.yyx).x-ham(q-e.yyx).x)); bool steel=m.y<1.5;
  float kn=steel&&q.y>-.27?carve(q):0.,br=vn(vec2(q.x*5.,(q.y+q.z)*90.))*.5+vn(q.yx*vec2(40.,6.))*.5; if(steel) g=normalize(g+(vec3(br,vn(q.xy*30.),vn(q.zy*30.))-.5)*.12);
  vec3 n=M*g,l=normalize(vec3(-.5,.8,.75)),r=reflect(rd,n); float ao=sat(.35+ham(q+g*.09).x/.09*.65);
  vec3 bs=steel?mix(vec3(.17,.19,.22),vec3(.4,.43,.48),br):vec3(.2,.1,.05)*(.7+.6*br); float ht=r.y+.1*br;
  vec3 env=mix(vec3(.03,.04,.06),vec3(.3,.36,.46),ss(-.5,.1,ht)); env+=vec3(1.15,1.25,1.4)*ss(.2,.42,ht)*(1.-ss(.75,.95,ht)); env+=vec3(.9,.75,.6)*ss(.62,.8,r.x)*ss(-.5,0.,r.y)*.5;
  vec3 s=bs*(.16+.95*max(dot(n,l),0.))+env*(steel?.55:.03); s+=pow(max(dot(r,l),0.),steel?52.:9.)*(steel?1.9:.12); s*=ao; s*=1.-.6*min(kn,1.);
  float ch=ss(.1,.3,u_t)*exp(-max(u_k,0.)*4.); s+=u_tint*(pow(1.-max(dot(n,-rd),0.),2.5)*1.8+.1+min(kn,1.)*5.)*ch; o=vec4(s,1.); }`;

export default define({
  id: "hammerfall",
  name: "Hammerfall",
  line: "A storm hammer hits the glass and your page comes down in pieces.",
  seconds: 1.89,
  // the last thing to move is gone by here
  ends: 0.7,
  rust: true,
  solid: true,
  controls: {
    lightning: { label: "Lightning", type: "color", value: "#7cc4ff" },
    pieces: { label: "Pieces", min: 60, max: 420, step: 10, value: 240 },
    force: { label: "Force", min: 0.4, max: 2, step: 0.05, value: 1 },
    bolts: { label: "Bolts", min: 0, max: 12, step: 1, value: 5 },
    spin: { label: "Throw", min: 0, max: 2.5, step: 0.05, value: 1 },
    storm: { label: "Storm", min: 0, max: 1.4, step: 0.05, value: 1 },
    shake: { label: "Shake", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: quad(gl, back), air: quad(gl, BOLT + air), glass: solid(gl, V, F), hammer: quad(gl, H) }),
  scene({ gl, tools, full, core, mesh, w, h, ox, oy, unit, opts }) {
    const mx = Math.min(w * 0.3, h * 0.34);
    const hit = [sat(ox, mx, w - mx), sat(oy, h * 0.34, h * 0.66)];
    const glass = mesh([2, 2, 3, 2]).fill(core().shatter(7, hit[0], hit[1], w, h, Math.round(opts.pieces), 0.95));
    const r = rng(3);
    const jolt = [...Array(64)].map(() => r() - 0.5);
    const asp = w / h;
    const H = [((hit[0] - w / 2) / h) * 2, -((hit[1] - h / 2) / h) * 2];
    const small = Math.min(1, asp / 1.1);
    return (t, sec, base) => {
      const k = (t - HIT) * 2.7;
      const a = sat((t - 0.03) / (HIT - 0.03));
      const back = ss(0.46, 0.7, t);
      const e = a * a * (1.6 - 0.6 * a);
      const at = [asp * 1.1 + 0.5, 1.5, 1.3].map((v, i) => v + ([H[0], H[1], 0.4][i] - v) * e);
      [-asp * 0.7 - 1.2, 2.6, 1.2].forEach((v, i) => (at[i] += (v - at[i]) * back * back));
      if (k > 0) at[2] += 0.1 * Math.exp(-k * 9) * Math.sin(k * 40);
      const near = 3 / (3 - at[2]);
      const u = { ...base, u_tint: hex(opts.lightning), u_hit: hit, u_k: k, u_storm: opts.storm, u_bolts: opts.bolts, u_force: opts.force, u_spin: 1, u_thick: 7 * unit, u_cast: 0 };
      gl.disable(gl.DEPTH_TEST);
      tools.back(u);
      full.draw();
      if (k > 0 && t < 0.97) {
        gl.enable(gl.DEPTH_TEST);
        tools.glass(u);
        glass.draw();
        gl.disable(gl.DEPTH_TEST);
      }
      if (t > 0.03 && t < 0.72) {
        tools.hammer({ ...u, u_at: at, u_a: a, u_back: back, u_turns: opts.spin });
        full.draw();
      }
      blend(gl, "add");
      tools.air({ ...u, u_tip: k < 0 ? [w / 2 + (at[0] * near * h) / 2, h / 2 - (at[1] * near * h) / 2] : hit });
      full.draw();
      const s = k > 0 ? Math.exp(-k * 5) * 0.022 * opts.shake * small : 0;
      const i = Math.floor(sec * 60) % 60;
      const f = k > 0 ? Math.exp(-k * 20) * 0.9 : 0;
      return { bloom: 0.75, shake: [jolt[i] * s, jolt[i + 3] * s], split: k > 0 ? 0.02 * Math.exp(-k * 5) : 0, from: [hit[0] / w, hit[1] / h], flash: [f, f, f] };
    };
  },
});
