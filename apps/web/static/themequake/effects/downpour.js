import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

const F = `uniform float u_rain,u_size2,u_mist,u_storm,u_streak,u_lens,u_glint,u_air,u_cold,u_push,u_side;
float ang,front;
// one sheet of drops: xy the way it bends light, z how much water, w its shine
vec3 beads(vec2 p,float n,float seed,float amount){ vec2 g=p*n,id=floor(g); vec3 best=vec3(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 c=id+vec2(i,j); vec2 h=hash2(c+seed); float a=hash(c*1.7+seed+9.); if(a>amount) continue; float born=ss(a*.9,a*.9+.12,sat(amount*1.3)); float r=(.10+.34*pow(hash(c+seed+3.),2.2))*born; vec2 d=g-c-.2-.6*h; d.x*=1.+.25*(h.y-.5); d.y*=.86+.1*sign(d.y); float l=length(d)/max(r,.001); if(l<1.){ float z=sqrt(1.-l*l); if(z*r>best.z) best=vec3(d/r*(1.-z*.35),z*r+.12); } } return best; }
// drops that let go and run, leaving a clear track and little ones behind
vec3 runs(vec2 p,float n,float seed,float amount){ vec2 g=vec2(p.x*n,p.y*n*.22); float col=floor(g.x); float h=hash(vec2(col,seed)); g.y+=T*(.55+h*1.0)*u_streak+h*9.; float id=floor(g.y); vec2 f=vec2(fract(g.x)-.5,fract(g.y)-.5); float a=hash(vec2(col,id)+seed); if(a>amount) return vec3(0.); float wob=.22*sin(p.y*7.+h*20.)+.08*sin(p.y*19.+a*9.); float y=-.36+.08*sin(T*3.+a*6.); vec2 d=vec2((f.x-wob),(f.y-y)*4.5); float r=.17+.14*h; float l=length(d*vec2(1.,d.y>0.?.72:1.))/r; vec3 q=vec3(0.); if(l<1.){ float z=sqrt(1.-l*l); q=vec3(d/r,z*r+.2); }
  float tr=ss(.9*r,.2*r,abs(d.x))*ss(y,y+.05,f.y)*ss(.5,.1,f.y); vec2 e=vec2(d.x,mod(p.y*n,.55)-.27); float r2=.085*(ss(.5,-.3,f.y)); float l2=length(e)/max(r2,.001); if(l2<1.&&f.y>y) q=vec3(e/r2,.18*sqrt(1.-l2*l2)+.08); return q.z>0.?q:vec3(d.x*tr*.9,0.,tr*.05); }
vec4 water(vec2 p,float k,float n){ vec3 a=beads(p,n,3.,k*.75),b=beads(p*1.0+4.,n*2.3,11.,k*.8),c=runs(p,n*.62,5.,sat(k*1.7-.2)); // a drop that runs takes the ones in its way with it
  float took=step(.001,c.z); a.z*=1.-took; b.z*=1.-took; vec3 q=c.z>a.z?c:a; if(b.z*.5>q.z) q=b; float r=length(q.xy); return vec4(q,q.z>0.?1.:0.); }
vec3 glass(vec3 q,vec2 p,bool now,float mist){ vec2 at=p-q.xy*.16*u_lens*step(.001,q.z)*(.6+q.z); float lod=q.z>.07?0.:mist*5.6*(1.-.9*sat(q.z*26.)); vec2 uv=clamp(toP(at)/u_size,.001,.999); vec3 c; if(lod<.05) c=q.z>.07?(now?textureLod(u_new,uv,2.6).rgb:textureLod(u_old,uv,2.6).rgb):now?Next(at):Was(at); else { c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*2.399,r=sqrt((float(i)+.5)/8.); vec2 u=uv+vec2(cos(a),sin(a))*r*.011*mist*vec2(1./asp,1.); c+=now?textureLod(u_new,u,lod*.72).rgb:textureLod(u_old,u,lod*.72).rgb; } c/=8.; }
  if(q.z>.07){ float up=dot(normalize(q.xy+1e-4),normalize(vec2(-.5,.8))); float l=length(q.xy); c*=1.-.55*ss(.55,1.,l)*(.6-.4*up); c+=pow(sat(up),3.)*ss(.45,.8,l)*ss(1.,.88,l)*.55*u_glint; c+=ss(.2,.1,length(q.xy-vec2(-.3,.45)))*.8*u_glint; c+=(1.-D)*vec3(.17,.20,.23)*(.55-.45*q.y)*ss(1.,.3,l); } return c; }
void main(){ vec2 p=start(); float n=6.2/u_size2;
  float wet=ss(.0,.28,t)*u_rain; float k=sat((t-.245)/.50); k=k<.28?k*k/.4032:k>.72?1.-(1.-k)*(1.-k)/.4032:(k-.14)/.72; vec2 piv=vec2(asp*.10,-1.42); vec2 d=vec2(p.x*u_side,p.y)-piv; float th=atan(d.x,d.y); float open=atan(asp+.6,.35)+.12; ang=mix(-open,open,k);
  front=(th-ang)*length(d); // left of the blade is behind it
  bool gone=front<0.; float b1=t-.185; float bolt=b1<0.?0.:ss(0.,.022,b1)*exp(-b1*30.)*.7; bolt*=u_storm;
  float dim=wet*.34*(1.-k)+0.; vec3 c;
  if(!gone){ vec4 w=water(p,wet,n); // the fog creeps in from the edges
    vec2 rim=abs(p)/vec2(asp,1.); float m=u_mist*ss(.0,.16,t-.12*(1.-ss(.25,1.05,max(rim.x,rim.y)+.25*(vn(p*2.3)-.5)))); c=glass(w.xyz,p,false,m); float grey=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(grey)*vec3(.86,.94,1.02),.45*u_cold*m*(1.-D*.0)); c=mix(c,c*.72+.02,ss(0.,.29,t)*D); c=mix(c,vec3(.74,.79,.84),.24*m*(w.z>.07?0.:1.-.8*sat(w.z*26.))*(D>.5?.55:.55));
    // the blade shoves a ridge of water along in front of it
    float rd=front-.012; float lump=u_push*(.014+.020*vn(vec2(length(d)*16.,T*3.))+.016*vn(vec2(length(d)*41.,T*4.5))); if(k>0.&&k<1.&&rd<lump){ float s=sat(rd/lump); float z=sqrt(max(1.-pow(s*2.-1.,2.),0.)); vec2 tn=vec2(cos(ang)*u_side,-sin(ang)); vec3 rf=Was(p-tn*(s-.5)*.22); c=mix(c,rf*(.62+.5*z)+pow(z,14.)*.32*ss(.25,.6,s),.9); } }
  else { float since=sat((k-sat((th+open)/(2.*open)))*1.2+max(t-.74,0.)*1.5); float dry=1.-ss(.64,.73,t); float again=.0*ss(.12,.5,since)*dry*u_rain; vec4 w=water(p+7.,again,n); if(w.z<=.07) w=vec4(0.); c=glass(w.xyz,p,true,0.);
    float sm=vn(vec2(length(d)*150.,th*3.)); float film=exp(-since*9.)*(1.-since); c+=ss(.6,.95,sm)*film*.10*dry; c+=film*.05*vn(vec2(length(d)*44.,th*2.)); }
  // rubber and steel
  if(k>0.&&t<.72){ float R=length(d); float side=front; float len=ss(.32,.33,R); float blade=abs(side+.004)-.0135; float sh=ss(.09,-.01,abs(side+.055))*.34*len; c*=1.-sh; c=mix(c,vec3(.018,.018,.022)+.10*ss(.004,.0,abs(side+.004)),ss(.002,-.001,blade)*len);
    float x=side+.030; float arm=abs(x+.012*(R-1.)*(1.))-.0165*(1.25-.28*R); vec3 met=vec3(.055,.058,.065)+vec3(.55,.6,.68)*pow(sat(1.-abs(x+.004)/.012),4.)*.55; c=mix(c,met,ss(.002,-.002,arm)*ss(1.62,1.6,R)); for(int i=0;i<4;i++){ float r=.55+float(i)*.42; float br=max(abs(R-r)-.017,abs(side+.013)-.021); c=mix(c,vec3(.05,.052,.06)+.20*ss(.012,.0,abs(R-r+.008)),ss(.002,-.002,br)); } }
  // rain still in the air
  for(int i=0;i<3;i++){ float f=float(i); vec2 q=turn(.10,p)*vec2(26.+f*16.,1.3+f*.5); q.y+=T*(7.+f*2.5); q.x+=f*9.; float h=hash(floor(q)); float l=ss(.12,.0,abs(fract(q.x)-.5))*ss(0.,.4,fract(q.y))*ss(1.,.7,fract(q.y)); c+=(D>.5&&!gone?-.10:.14)*l*step(.72,h)*wet*u_air*(1.-ss(.60,.725,t))*(1.-f*.22); }
  c+=vec3(.75,.85,1.)*bolt*(.35+.5*ss(-1.,1.,p.y)); c=mix(Was(p),c,ss(0.,.03,t)); o=vec4(max(mix(c,Next(p),ss(.93,1.,t)),0.),1.); }`;

export default define({
  id: "downpour",
  name: "Downpour",
  line: "The page fogs up behind wet glass. One pass of the wiper and it's night out.",
  seconds: 2.55,
  // the last thing to move is gone by here
  ends: 0.74,
  moments: [[0, "Rain"], [0.25, "Lightning"], [0.34, "Wipe"], [0.88, "Clear"]],
  controls: {
    rain: { group: "Rain", label: "Rain", hint: "How many drops land on the glass.", at: 0.32, ends: ["A drizzle", "A downpour"], unit: "%", min: 0.2, max: 1, step: 0.02, value: 0.86 },
    drops: { group: "Rain", label: "Drop size", hint: "How big the drops are.", at: 0.32, ends: ["Tiny", "Fat"], min: 0.5, max: 2, step: 0.05, value: 1 },
    streak: { group: "Rain", label: "Running drops", hint: "How fast drops run down the glass.", at: 0.32, move: [0.1, 0.35], ends: ["They hang", "They race"], min: 0, max: 2, step: 0.05, value: 1 },
    air: { group: "Rain", label: "Rain in the air", hint: "The streaks that fall in front of the glass.", at: 0.32, ends: ["None", "Heavy"], min: 0, max: 4, step: 0.1, value: 1 },
    lens: { group: "Glass", label: "Bends the page", hint: "How much your page is turned over inside each drop.", at: 0.32, near: 2.6, eye: [0.5, 0.4], ends: ["Flat", "Like a lens"], min: 0, max: 3, step: 0.05, value: 1 },
    glint: { group: "Glass", label: "Glint", hint: "The little highlights on the drops.", at: 0.32, near: 2.6, eye: [0.35, 0.4], ends: ["None", "Sparkling"], min: 0, max: 2.5, step: 0.05, value: 1 },
    mist: { group: "Glass", label: "Fog", hint: "How steamed up the glass gets.", at: 0.32, ends: ["Clear glass", "Steamed up"], unit: "%", min: 0, max: 1, step: 0.02, value: 0.72 },
    cold: { group: "Glass", label: "Grey weather", hint: "How much colour the rain takes out of your page.", at: 0.32, ends: ["Full colour", "Grey day"], min: 0, max: 2, step: 0.05, value: 1 },
    storm: { group: "Storm", label: "Lightning", hint: "The flash just before the wiper comes.", at: 0.26, ends: ["None", "Blinding"], min: 0, max: 1.5, step: 0.05, value: 0.6 },
    side: { group: "Wiper", label: "Wipes from", hint: "The side the wiper starts on.", at: 0.62, type: "choice", choices: ["left", "right"], value: "left" },
    push: { group: "Wiper", label: "Water it pushes", hint: "The ridge of water in front of the blade.", at: 0.6, near: 2, eye: [0.36, 0.49], ends: ["A dry blade", "A wave"], min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => ({ paint: painted(gl, F) }),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools.paint({ ...base, u_rain: opts.rain, u_size2: opts.drops, u_mist: opts.mist, u_storm: opts.storm, u_streak: opts.streak, u_lens: opts.lens, u_glint: opts.glint, u_air: opts.air, u_cold: opts.cold, u_push: opts.push, u_side: opts.side === "right" ? -1 : 1 });
    full.draw();
    return { bloom: 0.25 };
  },
});
