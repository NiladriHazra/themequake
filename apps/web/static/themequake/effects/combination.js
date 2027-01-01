import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a safe dial cut out of the page. rings turn against each other, and a pointer on each one wipes the other theme on as it goes round
const body = `uniform vec3 u_metal; uniform float u_rings,u_turns,u_far,u_click;
// where the page runs out there is the steel it is laid on, turned on a lathe
vec3 steel(float r,vec2 n){ float g=vn(vec2(r*260.,3.))*.5+vn(vec2(r*90.,7.))*.5; float a=atan(n.y,n.x); float s=pow(abs(cos(a-.95)),10.)+.55*pow(abs(cos(a+.55)),18.); return u_metal*(.16+.62*s)*(.78+.44*g); }
// turns, runs a hair past the mark and drops back into it
float dial(float k){ k=sat(k); float e=k*k*k*(k*(6.*k-15.)+10.); return e+.010*u_click*sin(ss(.72,1.,k)*PI)*ss(.72,.86,k); }
void main(){ vec2 p=start(); vec2 d=p; float r=length(d),px=2./u_size.y; float w=length(vec2(asp,1.))/u_rings; float i=floor(r/w),f=r/w-i; float way=mod(i,2.)<.5?1.:-1.;
  // one ring after another, the outermost first, two or three moving at a time
  float lag=(u_rings-1.-i)/max(u_rings-1.,1.)*.58; float k=sat((t-.02-lag)/.37); float e=dial(k); float live=ss(0.,.10,t)*ss(1.,.90,t);
  float a=way*e*TAU*u_turns; vec2 q=turn(a,d); vec2 at=e<=0.||e==1.?d:q; float off=max(abs(at.x)-asp,abs(at.y)-1.);
  // the pointer stays still on the safe, so the change runs round with the ring
  float an=atan(q.x,q.y)*way; float go=mod(an/TAU+1.,1.); float ch=k<=0.?0.:k>=1.?1.:ss(.004,-.004,go-ss(.10,.86,k)*1.01);
  vec3 c=mix(Was(at),Next(at),ch); vec3 st=steel(r,normalize(d+1e-5)); c=mix(c,st,ss(-px,px,off)*ss(0.,.03,k)*ss(1.,.97,k)); float away=ss(0.,.12,k)*ss(1.,.90,k); float ring=max(away,0.);
  // bevels: lit from the top left, and a groove between rings
  float l=dot(normalize(d+1e-5),normalize(vec2(-.6,.8))); float in1=f*w,out1=(1.-f)*w; float b=.016; float bev=exp(-in1/b)*-l+exp(-out1/b)*l; c+=bev*.30*live*mix(vec3(1.),u_metal,.5);
  float groove=ss(.0045,.001,min(in1,out1)); c*=1.-.80*groove*live; c*=1.-.26*exp(-in1*16.)*live*step(.5,i);
  // each ring has a steel lip, thick enough to catch the light
  float lp=ss(.0165,.0145,out1)*ss(.0035,.0055,out1)*step(r,u_rings*w-w*.02); c=mix(c,st*1.15+.06,lp*live*.95);
  // the scale engraved along the outside of each ring
  float n=floor(60.*(i+1.)/2.); float u=(atan(q.x,q.y)/TAU+.5)*n; float m=abs(fract(u)-.5)/n*TAU*r; float big=step(.5,mod(floor(u),5.))<.5?1.:0.; float tick=ss(px*1.1,0.,m-.0011)*ss(.0,.003,out1-.020)*ss(.003,0.,out1-.034-.018*big);
  c=mix(c,mix(u_metal,vec3(.1),step(.5,dot(c,vec3(.33)))),tick*.55*live);
  float sheen=pow(sat(cos((atan(d.y,d.x)-1.1)*2.)*.5+.5),14.)+.5*pow(sat(cos((atan(d.y,d.x)+.5)*2.)*.5+.5),22.); c+=u_metal*sheen*.10*live*(.4+.6*away);
  float cut=exp(-abs(go-ss(.10,.86,k)*1.01)*TAU*r*80.)*away; c+=u_metal*cut*.55; o=vec4(c,1.); }`;

export default define({
  id: "combination",
  name: "Combination",
  line: "The page turns in rings like a safe dial until every ring lines up.",
  seconds: 2.9,
  controls: {
    rings: { label: "Rings", min: 3, max: 9, step: 1, value: 5 },
    metal: { label: "Metal", type: "color", value: "#c9cdd6" },
    turns: { label: "Turns", min: 1, max: 2, step: 1, value: 1 },
    click: { label: "Click", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_rings: opts.rings, u_turns: opts.turns, u_click: opts.click, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
