import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";
import { quake } from "../core/trail.js";

// you fly through the page. its letters pass on every side as sheets, one behind the other, and the first sheets of the other page come out of the same point
const body = `uniform vec3 u_blue; uniform float u_stars,u_long,u_twist,u_go,u_fast;
vec3 warm(vec3 c){ return pow(max(c,0.),vec3(2.2)); }
// the paper without the print: the lightest of a light page, the darkest of a dark one
vec3 paper(bool old){ vec3 m=old?textureLod(u_old,vec2(.5),12.).rgb:textureLod(u_new,vec2(.5),12.).rgb,best=m; float up=dot(m,vec3(.33))>.45?1.:-1.; for(int i=0;i<6;i++){ vec2 uv=vec2(.12+.15*float(i),fract(.13+.37*float(i))*.8+.1); vec3 c=old?textureLod(u_old,uv,3.).rgb:textureLod(u_new,uv,3.).rgb; if(dot(c-best,vec3(1.))*up>0.) best=c; } return best; }
vec3 PA,PB;
// how much of this spot is print and not paper, and what colour it is
vec4 print(bool old,vec2 q,float lod){ vec2 uv=toP(q)/u_size; vec2 e=min(uv,1.-uv); if(e.x<0.||e.y<0.) return vec4(0.); vec3 c=old?textureLod(u_old,uv,lod).rgb:textureLod(u_new,uv,lod).rgb,b=old?PA:PB; return vec4(c,ss(.06,.40,length(c-b))*ss(0.,.02,min(e.x,e.y))); }
void main(){ vec2 p=start(),d=p-O; float r=length(d); vec2 n=d/max(r,1e-4); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+T*5.,vec2(.06711056,.00583715))));
  // depth you have come. the page you left is at 1, the one you reach is at the end of the way
  float z0=u_go,len=u_fast*u_long; PA=paper(true); PB=paper(false); vec3 pa=PA,pb=PB; float rr=r/length(vec2(asp+abs(O.x),1.+abs(O.y)));
  // the air between: the paper of one page turns into the paper of the other, from the point outwards
  float turn_=ss(-.16,.16,ss(.16,.60,t)*1.34-.17-rr); vec3 air=mix(warm(pa),warm(pb),turn_); vec3 c=air;
  float w0=0.; vec3 acc=vec3(0.); float cover=0.;
  // sheets of print, near to far, each one smeared along the way it moves while the shutter is open
  for(int i=0;i<7;i++){ float f=float(i),at=1.+f*.95; bool old=i<3; if(i==6) at=6.72; else if(i>=3) at=1.+f*.95; float z=at-z0; if(z<=.02) continue; vec3 col=vec3(0.); float a=0.; 
    for(int m=0;m<12;m++){ float k=(float(m)+j)/12.; float zz=max(z+(k-.5)*len*.30*min(1.,z*.9),.03); vec2 q=O+rot(u_twist*.10*(f>0.&&f<6.?f:0.)*sin(f*9.)+u_twist*.05*len*k)*d*zz; if(i>0&&i<6) q+=(hash2(vec2(f,3.))-.5)*vec2(.5,.5)*min(1.,z); vec4 s=print(old,q,len*.5); col+=warm(s.rgb)*s.a; a+=s.a; }
    a/=12.; col/=max(a*12.,1e-3); float far=i==0?1.:ss(3.1,.9,z); if(i==6) far=ss(3.4,1.5,z); float near=i==0?1.:ss(.02,.22,z); float ghost=(i==0||i==6)?1.:ss(.05,.5,u_fast); 
    // going fast, ink turns to light
    vec3 star=mix(mix(vec3(.46,.20,1.),u_blue,ss(.2,.5,hash(vec2(f,1.)))),vec3(.35,.9,1.),ss(.6,1.,vn(n*9.+f))); star=warm(star)*(1.6+1.8*a); vec3 ink=mix(col,star,ss(.35,.95,u_fast)*.85*u_stars); float al=sat(a*mix(1.,2.2,u_fast))*far*near*ghost*(1.-cover); acc+=ink*al; cover+=al; }
  c=c*(1.-cover)+acc;
  // fine threads of the same light, all from the one point
  float th=pow(vn(n*46.),3.)*pow(vn(vec2(vn(n*90.+4.)*31.+n.x*7.,.28/max(r,.02)+z0*2.6+n.y*5.)),2.); float dark=turn_; vec3 hue=mix(u_blue,vec3(.62,.38,1.),vn(n*21.)); float amt=u_fast*u_stars*ss(.03,.5,r); c=mix(c,c*(1.-.75*sat(th*7.)*amt)+warm(hue)*th*6.*amt,mix(.75,1.,dark));
  c+=mix(u_blue,vec3(1.),.6)*u_fast*.9*(.0035/(r*r*6.+.006)+.05*exp(-r*3.))*ss(.25,.5,t)*ss(.80,.5,t);
  vec3 o3=pow(max(c,0.),vec3(1./2.2)); float calm=ss(.10,0.,len)*step(.5,t)+ss(.05,0.,t)*step(t,.5); vec2 still=O+d*(t<.5?1.-z0:6.72-z0); o3=mix(o3,t<.5?Was(still):Next(still),sat(calm)); o=vec4(mix(o3,t<.5?Was(p):Next(p),t<.5?ss(.02,0.,t):ss(.985,1.,t)),1.); }`;

const ease = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * x * (x * (x * 6 - 15) + 10));
// a breath back, then the way there, and a long settle
const way = (t) => -0.07 * Math.sin(Math.min(1, t / 0.2) * Math.PI) ** 2 + 5.72 * ease((t - 0.08) / 0.9);

export default define({
  id: "hyperjump",
  name: "Hyperjump",
  line: "Punch it. You fly through the words of your page, they stretch into starlight, and the other page comes out of the same point.",
  seconds: 2.8,
  ends: 1,
  controls: {
    blue: { label: "Light", type: "color", value: "#8fb4ff" },
    stars: { label: "Brightness", min: 0, max: 2.5, step: 0.05, value: 1 },
    long: { label: "Stretch", min: 0.2, max: 2, step: 0.05, value: 1 },
    twist: { label: "Twist", min: -3, max: 3, step: 0.1, value: 1 },
    shake: { label: "Shake", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene({ tools, full, opts }) {
    return (t, sec, base) => {
      const fast = Math.min(1, Math.max(0, (way(t + 0.01) - way(t - 0.01)) / 0.02 / 11.5));
      tools({ ...base, u_blue: hex(opts.blue), u_stars: opts.stars, u_long: opts.long, u_twist: opts.twist, u_go: way(t), u_fast: fast });
      full.draw();
      return { bloom: 0.4 * fast, split: 0.006 * fast ** 3, shake: quake(sec, 0.003 * fast ** 3 * opts.shake) };
    };
  },
});
