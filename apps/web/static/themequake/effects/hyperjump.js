import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";
import { quake } from "../core/trail.js";

// a long exposure of the page itself. every streak is a pixel you were just looking at, pulled towards you down one straight line
const body = `uniform vec3 u_blue; uniform float u_stars,u_long,u_twist;
vec3 page(vec2 q){ return t<.5?Was(q):Next(q); }
vec3 warm(vec3 c){ return pow(max(c,0.),vec3(2.2)); }
// light that crossed this spot while the shutter was open
vec3 pull(vec2 d,float s,float j){ vec3 c=vec3(0.),sky=warm((t<.5?textureLod(u_old,vec2(.5),12.).rgb:textureLod(u_new,vec2(.5),12.).rgb)); float w=0.; for(int i=0;i<32;i++){ float k=(float(i)+j)/32.; vec2 q=O+rot(k*s*u_twist*.12)*d*exp(-k*s); vec3 v=warm(page(q)); float g=exp(-k*.7)*(1.+9.*length(v-sky)); c+=v*g; w+=g; } return c/w; }
// the page wrapped round the inside of a tunnel and drawn out along it, the way slit-scan film does it
vec3 tube(vec2 d,float go,float len){ float r=max(length(d),.004); vec2 n=d/r; vec3 c=vec3(0.); float z=.34/r; float f1=vn(n*34.),f2=vn(n*120.+7.),f3=vn(n*11.-3.);
  for(int i=0;i<10;i++){ float k=(float(i)+hash(d*733.+float(i)))/10.; float y=(z+k*len*.5)*.09+go+f3*.5+f1*.16; float w=abs(fract(y)*2.-1.); vec2 q=O+n*vec2(1.25,.85)*(.10+.95*w); c+=pow(warm(mix(Was(q),Next(q),ss(.44,.56,t))),vec3(1.25)); } c/=10.;
  // fine threads that run the whole length, never dots
  float th=pow(f1,2.)*1.5+pow(f2,3.)*3.2; float run=.55+.9*pow(vn(vec2(f2*40.+n.x*9.,z*.28+go*7.+n.y*9.)),2.); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.9)/(l+.25);
  // each thread has a star's own colour, from violet through the light you picked to white, and keeps a little of the page it came from
  float lit=th*run,hue=vn(n*23.+40.); vec3 star=mix(vec3(.46,.20,1.),u_blue,ss(.25,.55,hue)); star=mix(star,vec3(.30,.85,1.),ss(.62,.85,hue)*.7); star=mix(star,vec3(1.,.55,.75),ss(.84,.97,vn(n*51.+9.))*.8); star*=.55+.65*c;
  c=star*pow(lit,1.8)*.30+vec3(1.,.98,.95)*pow(max(lit-1.15,0.),2.)*.7; c+=mix(vec3(.003,.005,.022),vec3(.016,.008,.045),f3); return c*ss(.0,.55,r)*(.75+.5*r); }
void main(){ vec2 p=start(); O*=1.-ss(0.,.42,t); vec2 d=p-O; float r=length(d),j=fract(52.9829189*fract(dot(gl_FragCoord.xy+T*5.,vec2(.06711056,.00583715))));
  float in1=sat(t/.46),out1=sat((1.-t)/.46); float s=(t<.5?pow(in1,4.)*4.2:pow(out1,4.5)*4.6)*u_long;
  // a breath back before the kick, and a long settle after it
  float sc=t<.5?1.+.09*pow(sin(sat(in1*1.4)*PI),2.)*(1.-in1):mix(1.,2.4,pow(out1,5.)); vec3 c=pull(d*sc,s,j);
  // the tunnel opens from the point you are flying at, and the other page comes out of that same point
  float way=.5+r*.5/1.9,fast=ss(-.16,.16,ss(.16,.46,t)*1.5-.20-r*.56)*(1.-ss(-.16,.16,ss(.50,.76,t)*1.5-.20-r*.56)); float go=t*1.1+pow(sat(t/.5),3.)*1.4+(t>.5?(1.-pow(out1,3.))*.9:0.);
  vec3 tun=tube(rot(u_twist*.35*(t-.5)/(.35+r))*d,go,.4+2.6*fast*u_long)*u_stars; c=mix(c,tun,fast);
  // where you are headed: a point, then the whole other page
  float near=ss(.34,.5,t)*(1.-ss(.5,.66,t)); vec3 heart=mix(u_blue,vec3(1.),.6); c+=heart*near*(.004/(r*r*9.+.006)+.010/(r+.12)); float pop=exp(-pow((t-.5)*26.,2.)); c+=heart*pop*(.16+1.1*exp(-r*3.2));
  c*=1.-.35*fast*ss(.7,1.9,r); o=vec4(mix(pow(max(c,0.),vec3(1./2.2)),t<.5?Was(p):Next(p),t<.5?1.-ss(0.,.03,t):ss(.965,1.,t)),1.); }`;

export default define({
  id: "hyperjump",
  name: "Hyperjump",
  line: "Punch it. Every pixel of the page stretches into starlight, and you drop out into the other one.",
  seconds: 2.8,
  ends: 0.97,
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
      tools({ ...base, u_blue: hex(opts.blue), u_stars: opts.stars, u_long: opts.long, u_twist: opts.twist });
      full.draw();
      const s = Math.exp(-(((t - 0.47) * 8) ** 2)) * 0.004 * opts.shake;
      return { bloom: 0.55, split: 0.008 * Math.exp(-(((t - 0.5) * 6) ** 2)), shake: quake(sec, s) };
    };
  },
});
